import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Datos } from './bd.ts';
import { resumirEstudio } from './estudio.ts';
import type { FichaLeccion } from './ficha.ts';

const ficha = (id: string, orden: number, publicada = true): FichaLeccion => ({
  id, titulo: id, nivel: 'basico', modulo: id === 'c' ? 'semiologia' : 'anatomia-fisiologia', orden,
  ...(publicada && { publicada: { minutos: 5, preguntas: ['1', '2'], archivo: '', revisado: '', borrador: false } }),
});
const temario = [ficha('a', 1), ficha('b', 2), ficha('c', 3, false)];
const leida = (leccion: string, terminada: boolean) => ({ leccion, seccion: 's', dentro: 0, terminada, fecha: '2026-01-01' });
const respuesta = (leccion: string, pregunta: string, recordada: boolean) => ({
  id: `${leccion}/${pregunta}`, leccion, materia: 'ginecologia-obstetricia', recordada, fecha: '2026-01-01',
});
const hoy = (datos: Partial<Datos>, fichas = temario) =>
  resumirEstudio(fichas, { recuerdos: [], ajustes: [], lecturas: [], intentos: [], sesiones: [], ...datos }).hoy;

test('Hoy: una lección empezada va antes que las preguntas no recordadas', () => {
  const r = hoy({ lecturas: [leida('a', true), leida('b', false)], recuerdos: [respuesta('a', '1', false)] });
  assert.ok(r.estado === 'continuar' && r.leccion.id === 'b');
});

test('Hoy: las preguntas no recordadas van antes que una lección nueva', () => {
  const r = hoy({ lecturas: [leida('a', true)], recuerdos: [respuesta('a', '1', false), respuesta('a', '2', true)] });
  assert.ok(r.estado === 'repasar' && r.leccion.id === 'a' && r.preguntas === 1);
});

test('Hoy: sin nada pendiente ofrece la siguiente lección disponible', () => {
  const r = hoy({ lecturas: [leida('a', true)], recuerdos: [respuesta('a', '1', true), respuesta('a', '2', true)] });
  assert.ok(r.estado === 'empezar' && r.leccion.id === 'b');
});

test('Hoy: al terminar todo lo disponible, está al día', () => {
  const r = hoy({ lecturas: [leida('a', true), leida('b', true)], recuerdos: [respuesta('a', '1', true)] });
  assert.equal(r.estado, 'al-dia');
});

test('separa lecciones completadas y preguntas recordadas', () => {
  const datos = { ajustes: [], intentos: [], sesiones: [], lecturas: [leida('a', true), leida('b', false)], recuerdos: [respuesta('a', '1', true), respuesta('a', '2', false)] };
  const e = resumirEstudio(temario, datos);
  assert.deepEqual(e.completadas('basico'), { hechas: 1, total: 3 });
  assert.deepEqual(e.recuerdo, { hechas: 1, total: 4 });
  assert.equal(e.porRepasar, 1);
  // El módulo de 'c' no tiene nada publicado: no se muestra.
  assert.deepEqual(e.modulos, [{ modulo: 'anatomia-fisiologia', completadas: { hechas: 1, total: 2 }, aciertos: { hechas: 0, total: 0 } }]);
  assert.deepEqual(temario.map(e.estadoLeccion), ['completada', 'en-curso', undefined]);
});

test('Hoy: solo invita a conocer la colección si no hay lecciones publicadas', () => {
  assert.equal(hoy({ lecturas: [leida('a', false)] }, [ficha('c', 3, false)]).estado, 'sin-lecciones');
});
