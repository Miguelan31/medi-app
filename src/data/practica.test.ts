import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Intento, Sesion } from './esquema.ts';
import { convertir } from './repaso.ts';
import { resumirEstudio } from './estudio.ts';
import type { FichaConPractica, FichaLeccion } from './ficha.ts';
import { ajustarCantidad, crearSesion, depurarSesion, elegibles, leerEleccion, resumirPractica, TIPOS_ELEGIBLES, type Banco, type TipoElegible } from './practica.ts';

const FECHA = '2026-01-01';
const ficha = (id: string, conBanco = true): FichaLeccion => ({
  id, titulo: id, nivel: 'basico', modulo: 'anatomia-fisiologia', orden: 1, publicada: { minutos: 5, partes: 3, preguntas: ['m1'], archivo: '', revisado: '', borrador: false },
  ...(conBanco && { practica: { preguntas: ['1', '2'], casos: [1], conceptos: [0], archivo: '', borrador: false } }),
});
const banco = (leccion: string): Banco => ({
  leccion, fuentes: [], graficas: {},
  preguntas: ['1', '2'].map((id) => ({
    id, tema: leccion, nivel: 'basico', dificultad: 'baja', tipo: 'concepto', enunciado: id, fuentes: [], seccion: 's',
    opciones: ['a', 'b', 'c', 'd'].map((o) => ({ id: o, texto: o, porque: o, ...(o === 'a' && { correcta: true as const }) })),
  })),
});
const intento = (leccion: string, pregunta: string, acertada: boolean): Intento =>
  ({ id: `${leccion}/${pregunta}`, leccion, pregunta, acertada, fecha: FECHA });
const claves = ['x', 'y'].flatMap((leccion) => ['1', '2'].map((pregunta) => ({ leccion, pregunta })));

test('una práctica no repite preguntas, respeta la cantidad y conserva las cuatro opciones', () => {
  const s = crearSesion([banco('x'), banco('y')], claves, 3);
  assert.equal(s.preguntas.length, 3);
  assert.equal(new Set(s.preguntas.map((p) => `${p.leccion}/${p.pregunta}`)).size, 3);
  for (const p of s.preguntas) assert.deepEqual([...p.opciones].sort(), ['a', 'b', 'c', 'd']);
});

test('la respuesta correcta sale en las cuatro posiciones', () => {
  const lugares = Array.from({ length: 300 }, () => crearSesion([banco('x')], claves.slice(0, 1), 1).preguntas[0]?.opciones.indexOf('a'));
  for (const lugar of [0, 1, 2, 3]) assert.ok(lugares.filter((l) => l === lugar).length > 30);
});

test('la cantidad nunca supera las disponibles', () => {
  const fija = (cantidad: number, disponibles: number) => ajustarCantidad({ cantidad, personal: false }, disponibles);
  assert.deepEqual(fija(10, 15), { cantidad: 10, personal: false });
  assert.deepEqual(fija(20, 15), { cantidad: 10, personal: false });
  assert.deepEqual(fija(5, 3), { cantidad: 3, personal: true });
  assert.deepEqual(ajustarCantidad({ cantidad: 12, personal: true }, 15), { cantidad: 12, personal: true });
  assert.deepEqual(ajustarCantidad({ cantidad: 30, personal: true }, 15), { cantidad: 15, personal: true });
});

test('una elección guardada que no se entiende se ignora', () => {
  assert.equal(leerEleccion(undefined), undefined);
  assert.equal(leerEleccion('null'), undefined);
  assert.equal(leerEleccion('{"nivel":"otro","temas":[],"cantidad":5}'), undefined);
  assert.equal(leerEleccion('{"nivel":"basico","temas":["x"],"cantidad":5}')?.cantidad, 5);
});

test('al continuar se quitan las preguntas que ya no existen y se conserva el lugar', () => {
  const opciones = ['a', 'b', 'c', 'd'];
  const sesion: Sesion = { id: 'actual', posicion: 2, fecha: FECHA, preguntas: [
    { leccion: 'x', pregunta: 'retirada', opciones, elegida: 'a' }, { leccion: 'x', pregunta: '1', opciones, elegida: 'b' },
    { leccion: 'x', pregunta: '2', opciones },
  ] };
  const vigente = depurarSesion(sesion, [banco('x')]);
  assert.deepEqual([vigente.posicion, vigente.preguntas.map((p) => p.pregunta)], [1, ['1', '2']]);
});

test('recuerda la última respuesta, y solo ofrece continuar lo que no se terminó', () => {
  const sesion: Sesion = { id: 'actual', posicion: 0, fecha: FECHA, preguntas: [{ leccion: 'x', pregunta: '1', opciones: ['a'] }] };
  const temas = [ficha('x'), ficha('y'), ficha('z', false)];
  const r = resumirPractica(temas, [intento('x', '1', true), intento('x', '2', false), intento('z', '1', false)], [sesion]);
  assert.deepEqual([...r.ultimas], [['x/1', true], ['x/2', false], ['z/1', false]]);
  assert.equal(r.aMedias, sesion);
  assert.equal(resumirPractica(temas, [], [{ ...sesion, posicion: 1 }]).aMedias, undefined);
});

test('practicar o repasar no completa lecciones ni cambia el dorado', () => {
  const vacio = { recuerdos: [], ajustes: [], lecturas: [], intentos: [], sesiones: [], repasos: [], actividad: [] };
  const antes = resumirEstudio([ficha('x')], vacio);
  const intentos = [intento('x', '1', true), intento('x', '2', false)];
  const despues = resumirEstudio([ficha('x')], { ...vacio, intentos, repasos: convertir([], intentos) });
  assert.deepEqual(despues.completadas('basico'), antes.completadas('basico'));
  assert.equal(despues.estadoLeccion(ficha('x')), undefined);
  assert.deepEqual(despues.repasos.temas[0]?.recuerda, { hechas: 1, total: 2 });
});

test('filtra por tipo: casos, conceptos, falladas y sin ver', () => {
  const temas = ['x', 'y'].map((id) => ficha(id) as FichaConPractica);
  const ultimas = new Map([['x/1', true], ['x/2', false]]);
  const de = (tipo: TipoElegible) => elegibles(temas, tipo, ultimas).map((c) => `${c.leccion}/${c.pregunta}`);
  assert.deepEqual((Object.keys(TIPOS_ELEGIBLES) as TipoElegible[]).map(de),
    [['x/1', 'x/2', 'y/1', 'y/2'], ['x/2', 'y/2'], ['x/1', 'y/1'], ['x/2'], ['y/1', 'y/2']]);
});
