import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { FichaLeccion } from './ficha.ts';
import type { ModuloId } from './modulos.ts';
import { moduloAbierto, porModulo, siguienteDe } from './orden.ts';
import { necesitaRevision } from './revision.ts';

const ficha = (id: string, modulo: ModuloId, lista = false): FichaLeccion => ({
  id, titulo: id, nivel: 'basico', modulo, orden: 1,
  ...(lista && { publicada: { minutos: 5, partes: 3, preguntas: ['1'], archivo: '', revisado: '', borrador: false } }),
});
const temario = [ficha('a', 'anatomia-fisiologia', true), ficha('b', 'anatomia-fisiologia'), ficha('c', 'semiologia', true), ficha('d', 'parto')];

test('la siguiente lección es la próxima publicada, y la última no tiene', () => {
  assert.equal(siguienteDe(temario, 'a')?.id, 'c');
  assert.equal(siguienteDe(temario, 'c'), undefined);
});

test('agrupa por módulo sin los vacíos', () => {
  assert.deepEqual(porModulo(temario).map((m) => [m.modulo, m.lecciones.length]), [['anatomia-fisiologia', 2], ['semiologia', 1], ['parto', 1]]);
});

test('abre el módulo de la primera lección por completar', () => {
  assert.equal(moduloAbierto(temario, () => false), 'anatomia-fisiologia');
  assert.equal(moduloAbierto(temario, (l) => l.id === 'a'), 'semiologia');
  assert.equal(moduloAbierto(temario, () => true), 'anatomia-fisiologia');
  assert.equal(moduloAbierto([ficha('d', 'parto')], () => false), undefined);
});

test('una lección pide revisión después de 24 meses', () => {
  const hoy = new Date('2026-12-29T00:00:00Z');
  assert.equal(necesitaRevision('2024-12-28', hoy), true);
  assert.equal(necesitaRevision('2024-12-29', hoy), false);
  assert.equal(necesitaRevision(undefined, hoy), false);
});
