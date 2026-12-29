import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conservarCompletados, estaCompletado, idRecuerdo, leccionesCompletadas, parte, porcentaje, seCompleta, textoLecciones } from './avance.ts';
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
const completadas = (lecturas: Parameters<typeof leccionesCompletadas>[1]) => [...leccionesCompletadas(temario, lecturas)];

test('llegar al 100 % completa; el 99 % no', () => {
  assert.equal(porcentaje(990, 1000), 99);
  assert.equal(porcentaje(994, 1000), 99);
  assert.equal(porcentaje(1000, 1000), 100);
  assert.equal(porcentaje(1300, 1000), 100);
  assert.equal(porcentaje(-5, 1000), 0);
  assert.equal(seCompleta(99, false), false);
  assert.equal(seCompleta(100, false), true);
});

test('una consulta desde Práctica no completa', () => assert.equal(seCompleta(100, true), false));

test('abrirlo no basta', () => assert.deepEqual(completadas([lectura('a', false), lectura('c', false)]), []));

test('lo completado con la regla anterior se conserva, sin perder el punto de lectura', () => {
  const todas = [recuerdo('a', '1'), recuerdo('a', '2', false)];
  assert.deepEqual(conservarCompletados(temario, [], [recuerdo('a', '1')]), []);
  assert.deepEqual(completadas(conservarCompletados(temario, [], todas)), ['a']);
  assert.deepEqual(conservarCompletados(temario, [lectura('a', false)], todas), [lectura('a', true)]);
  assert.deepEqual(conservarCompletados(temario, [lectura('a', true)], todas), []);
});

test('el dorado sube una sola vez por tema', () => {
  const dorado = (lecturas: Parameters<typeof completadas>[0]) => completadas(lecturas).length;
  assert.equal(estaCompletado([lectura('a', false)], 'a'), false);
  assert.equal(estaCompletado([lectura('a', true)], 'a'), true);
  assert.equal(dorado([lectura('a', true)]), 1);
  assert.equal(dorado([lectura('a', true), lectura('a', true)]), 1);
});

test('ignora temas que ya no están en el temario', () => {
  assert.deepEqual(completadas([lectura('vieja', true)]), []);
});

test('el texto acompaña a la parte dorada', () => {
  assert.equal(textoLecciones({ hechas: 3, total: 13 }), '3 de 13 lecciones');
  assert.equal(textoLecciones({ hechas: 0, total: 1 }), '0 de 1 lección');
  assert.equal(parte({ hechas: 1, total: 4 }), 0.25);
  assert.equal(parte({ hechas: 0, total: 0 }), 0);
});
