import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Datos } from './bd.ts';
import { resumirEstudio } from './estudio.ts';
import type { FichaLeccion, FichaPublicada } from './ficha.ts';
import { convertir } from './repaso.ts';

const ficha = (id: string, orden: number, publicada = true): FichaLeccion => ({
  id, titulo: id, nivel: 'basico', modulo: id === 'c' ? 'semiologia' : 'anatomia-fisiologia', orden,
  ...(publicada && { publicada: { minutos: 5, partes: 3, preguntas: ['1', '2'], archivo: '', revisado: '', borrador: false } }),
});
const temario = [ficha('a', 1), ficha('b', 2), ficha('c', 3, false)];
const leida = (leccion: string, terminada: boolean) => ({ leccion, seccion: 's', dentro: 0, terminada, fecha: '2026-01-01' });
const respuesta = (leccion: string, pregunta: string, recordada: boolean) => ({
  id: `${leccion}/${pregunta}`, leccion, materia: 'ginecologia-obstetricia', recordada, fecha: '2026-01-01T12:00:00',
});
const hoy = (datos: Partial<Datos>, fichas = temario, ahora = new Date(2026, 5, 1, 12)) =>
  resumirEstudio(fichas, { recuerdos: [], ajustes: [], lecturas: [], intentos: [], sesiones: [], actividad: [], repasos: convertir(datos.recuerdos ?? [], datos.intentos ?? []), ...datos }, ahora).hoy;

test('Hoy: los repasos que tocan van primero, con su número y sus minutos', () => {
  const datos = { lecturas: [leida('a', true), leida('b', false)], recuerdos: [respuesta('a', '1', false), respuesta('a', '2', true)] };
  assert.deepEqual(hoy(datos), { estado: 'repasar', repasos: 2, minutos: 1 });
  // El 2 de enero solo vuelve la fallada.
  assert.deepEqual(hoy(datos, temario, new Date(2026, 0, 2, 12)), { estado: 'repasar', repasos: 1, minutos: 1 });
});

test('Hoy: sin repasos, sigue la lección empezada', () => {
  const r = hoy({ lecturas: [leida('a', true), leida('b', false)] });
  assert.ok(r.estado === 'continuar' && r.leccion.id === 'b');
});

test('Hoy: sin nada pendiente ofrece la siguiente lección disponible', () => {
  const r = hoy({ lecturas: [leida('a', true)], recuerdos: [respuesta('a', '1', true), respuesta('a', '2', true)] }, temario, new Date(2026, 0, 2, 12));
  assert.ok(r.estado === 'empezar' && r.leccion.id === 'b');
});

test('Hoy: al terminar todo lo disponible, está al día', () => {
  const r = hoy({ lecturas: [leida('a', true), leida('b', true)], recuerdos: [respuesta('a', '1', true)] }, temario, new Date(2026, 0, 2, 12));
  assert.equal(r.estado, 'al-dia');
});

test('separa lecciones completadas y preguntas recordadas', () => {
  const datos = { ajustes: [], intentos: [], sesiones: [], repasos: [], actividad: [], lecturas: [leida('a', true), leida('b', false)], recuerdos: [respuesta('a', '1', true), respuesta('a', '2', false)] };
  const e = resumirEstudio(temario, datos);
  assert.deepEqual(e.completadas('basico'), { hechas: 1, total: 3 });
  assert.equal(e.recordadas(temario[0] as FichaPublicada), 1);
  // El módulo de 'c' no tiene nada publicado: no se muestra.
  assert.deepEqual(e.modulos, [{ modulo: 'anatomia-fisiologia', completadas: { hechas: 1, total: 2 } }]);
  assert.deepEqual(temario.map(e.estadoLeccion), ['completada', 'en-curso', undefined]);
});

test('Hoy: solo invita a conocer la colección si no hay lecciones publicadas', () => {
  assert.equal(hoy({ lecturas: [leida('a', false)] }, [ficha('c', 3, false)]).estado, 'sin-lecciones');
});

test('Temario: en cada nivel, lo último a medias; si no hay, el primer tema sin empezar', () => {
  const seguir = (lecturas: Datos['lecturas'], fichas = temario) =>
    resumirEstudio(fichas, { recuerdos: [], ajustes: [], intentos: [], sesiones: [], repasos: [], actividad: [], lecturas }).seguir('basico');
  const vieja = { ...leida('a', false), fecha: '2025-12-01' };
  assert.deepEqual(seguir([vieja, leida('b', false)]), { estado: 'continuar', leccion: temario[1] });
  assert.deepEqual(seguir([leida('a', true)]), { estado: 'empezar', leccion: temario[1] });
  assert.equal(seguir([leida('a', true), leida('b', true)]).estado, 'al-dia');
  assert.equal(seguir([leida('a', true)], [ficha('a', 1)]).estado, 'completo');
  assert.equal(seguir([], [ficha('c', 3, false)]).estado, 'vacio');
});
