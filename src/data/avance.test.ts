import assert from 'node:assert/strict';
import { test } from 'node:test';
import { idRecuerdo, leccionesCompletadas, parte, textoLecciones } from './avance.ts';
import type { Recuerdo } from './esquema.ts';
import type { FichaLeccion } from './ficha.ts';

const ficha = (id: string, preguntas?: string[]): FichaLeccion => ({
  id, titulo: id, nivel: 'basico', modulo: 'anatomia-fisiologia', orden: 1,
  ...(preguntas && { publicada: { minutos: 5, preguntas, archivo: '', revisado: '', borrador: false } }),
});
const recuerdo = (leccion: string, pregunta: string, recordada = true): Recuerdo => ({
  id: idRecuerdo(leccion, pregunta), leccion, materia: 'ginecologia-obstetricia', recordada, fecha: '2026-01-01',
});
const lectura = (leccion: string, terminada: boolean) => ({ leccion, seccion: 's', dentro: 0, terminada, fecha: '2026-01-01' });
const temario = [ficha('a', ['1', '2']), ficha('b'), ficha('c', [])];
const completadas = (...datos: [Parameters<typeof leccionesCompletadas>[1], Recuerdo[]]) =>
  [...leccionesCompletadas(temario, ...datos)];

test('se completa al responder todas sus preguntas, aunque alguna se falle', () => {
  assert.deepEqual(completadas([], [recuerdo('a', '1')]), []);
  assert.deepEqual(completadas([], [recuerdo('a', '1'), recuerdo('a', '2', false)]), ['a']);
});

test('abrirla no basta y sin preguntas no se completa sola', () => {
  assert.deepEqual(completadas([lectura('a', false), lectura('c', false)], []), []);
});

test('una lección completada no se pierde al fallar ni al añadir preguntas', () => {
  assert.deepEqual(completadas([lectura('a', true)], [recuerdo('a', '1', false)]), ['a']);
});

test('ignora lecciones que ya no están en el temario', () => {
  assert.deepEqual(completadas([lectura('vieja', true)], [recuerdo('vieja', '1')]), []);
});

test('el texto acompaña a la parte dorada', () => {
  assert.equal(textoLecciones({ hechas: 3, total: 13 }), '3 de 13 lecciones');
  assert.equal(textoLecciones({ hechas: 0, total: 1 }), '0 de 1 lección');
  assert.equal(parte({ hechas: 1, total: 4 }), 0.25);
  assert.equal(parte({ hechas: 0, total: 0 }), 0);
});
