import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calcularAvance, idRecuerdo, textoAvance } from './avance.ts';
import type { FichaLeccion } from './contenido.ts';
import type { Recuerdo } from './esquema.ts';

const ficha = (id: string, preguntas?: string[]): FichaLeccion => ({
  id, titulo: id, materia: 'etica-medica', nivel: 'basico', orden: 1,
  ...(preguntas && { publicada: { minutos: 5, preguntas, archivo: '', borrador: false } }),
});
const recuerdo = (leccion: string, pregunta: string, recordada = true): Recuerdo => ({
  id: idRecuerdo(leccion, pregunta), leccion, materia: 'etica-medica', recordada, fecha: '2026-01-01',
});
const previstas = [ficha('a', ['1', '2']), ficha('b'), ficha('c'), ficha('d')];

test('una sola lección completa no da 100 % si hay más previstas', () => {
  assert.equal(calcularAvance(previstas, [recuerdo('a', '1'), recuerdo('a', '2')]), 0.25);
});

test('cada lección aporta la proporción de sus preguntas recordadas', () => {
  assert.equal(calcularAvance(previstas, [recuerdo('a', '1'), recuerdo('a', '2', false)]), 0.125);
  const dos = [ficha('a', ['1', '2']), ficha('b', ['1', '2', '3', '4', '5', '6', '7', '8'])];
  assert.equal(calcularAvance(dos, [recuerdo('b', '1')]), 1 / 16);
});

test('ignora preguntas retiradas y lecciones que ya no están publicadas', () => {
  assert.equal(calcularAvance(previstas, [recuerdo('a', 'vieja'), recuerdo('b', '1')]), 0);
});

test('sin lecciones publicadas no hay porcentaje', () => {
  assert.equal(calcularAvance([ficha('b')], []), undefined);
  assert.equal(textoAvance(undefined), 'en preparación');
});

test('el texto no exagera ni borra lo recordado', () => {
  const textos = [0, 0.001, 0.0099, 0.01, 1 / 13, 0.999, 1].map((n) => textoAvance(n).replace('\u00a0', ' '));
  assert.deepEqual(textos, ['0 %', 'menos de 1 %', 'menos de 1 %', '1 %', '8 %', '99 %', '100 %']);
});
