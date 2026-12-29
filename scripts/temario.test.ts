import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MODULOS } from '../src/data/modulos.ts';
import { cargarCobertura, leerCobertura, revisarCobertura } from './cobertura.ts';
import { leerLecciones, leerTemario, leerTemarios } from './lecciones.ts';
import { revisarTemario } from './reglas-registro.ts';

const temario = leerTemarios('content');
const lecciones = leerLecciones('content');

test('el temario tiene 101 lecciones: 19 básicas, 37 intermedias y 45 avanzadas', () => {
  const de = (nivel: string): number => temario.filter((t) => t.nivel === nivel).length;
  assert.deepEqual([temario.length, de('basico'), de('intermedio'), de('avanzado')], [101, 19, 37, 45]);
  assert.deepEqual(revisarTemario(temario), []);
});

test('cada módulo tiene las lecciones previstas', () => {
  assert.deepEqual(MODULOS.map((m) => temario.filter((t) => t.modulo === m.id).length), [7, 3, 2, 9, 6, 3, 4, 5, 8, 4, 7, 14, 9, 4, 9, 7]);
});

test('conserva los ids con progreso guardado', () => {
  assert.ok(temario.some((t) => t.id === 'ciclo-menstrual'));
  assert.equal(temario.find((t) => t.id === 'vaginitis-infecciones-transmision-sexual')?.titulo, 'Vaginitis y cervicitis');
});

test('todos los puntos de la cobertura tienen lección y su estado es el real', () => {
  assert.deepEqual(revisarCobertura(cargarCobertura(), temario, lecciones), []);
});

test('avisa de cada problema de la cobertura', () => {
  const previstas = leerTemario('ginecologia-obstetricia', '## Básico\n1. a | A\n2. b | B');
  const fila = (texto: string): string => revisarCobertura(leerCobertura(`## Uno\n\n| punto | lección | apartado | estado |\n| - | - | - | - |\n${texto}`), previstas, [
    { ...lecciones[0]!, campos: { id: 'a', estado: 'verificado' }, cuerpo: '## Tema\n\nTexto' },
  ]).filter((x) => !x.includes('"b" no trata')).join('\n');
  assert.equal(fila('| X | a | tema | Verificado |'), '');
  assert.match(fila('| X |  |  | En preparación |'), /ninguna lección lo trata/);
  assert.match(fila('| X | z |  | En preparación |'), /no está en el temario/);
  assert.match(fila('| X | a |  | Verificado |'), /falta el apartado/);
  assert.match(fila('| X | a | otro | Verificado |'), /no tiene el apartado/);
  assert.match(fila('| X | a | tema | Borrador |'), /debería ser "Verificado"/);
  assert.match(fila('| X | b |  | En preparación |\n| X | b |  | En preparación |'), /repetido/);
});
