import assert from 'node:assert/strict';
import { test } from 'node:test';
import { altura, trazar, type Punto } from './suave.ts';

const puntos: Punto[] = [[0, 0], [1, 0], [2, 1], [3, 0.2]];

test('la curva pasa por sus puntos y no los rebasa', () => {
  for (const [x, y] of puntos) assert.ok(Math.abs((altura(puntos, x) ?? NaN) - y) < 1e-9);
  for (let x = 0; x <= 3; x += 0.05) {
    const y = altura(puntos, x) ?? NaN;
    assert.ok(y >= -1e-9 && y <= 1 + 1e-9, `${x}: ${y}`);
  }
});

test('no hay altura fuera de los datos', () => {
  assert.equal(altura(puntos, 3.1), undefined);
  assert.equal(altura(puntos, -1), undefined);
  assert.match(trazar(puntos), /^M0\.0 0\.0C/);
});
