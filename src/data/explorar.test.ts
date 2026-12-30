import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conComa, decirHoras, enumerar } from './explorar.ts';

test('las horas se dicen como en la consulta', () => {
  assert.deepEqual([6, 24, 72, 126].map(decirHoras), ['6 horas', '1 día', '3 días', '5 días y 6 h']);
});

test('una lista se lee con "y" antes de lo último', () => {
  assert.deepEqual([['a'], ['a', 'b'], ['a', 'b', 'c']].map(enumerar), ['a', 'a y b', 'a, b y c']);
  assert.equal(conComa(0.8), '0,8');
});
