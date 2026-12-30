import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fraseDeValor, nombreEn, type GraficaRangos } from './grafica.ts';

const rango = (quien: string, desde: number, hasta: number, fuera: [string, string]) => ({ id: quien, nombre: quien, quien, desde, hasta, fuera, detalle: '', respaldo: [] });
const g = {
  unidad: 'días', ejemplos: { pregunta: '', que: 'el ciclo', valores: [] },
  rangos: [rango('FIGO', 24, 38, ['Frecuente', 'Infrecuente']), rango('otros textos', 21, 35, ['Muy frecuente', 'Poco frecuente'])],
} as unknown as GraficaRangos;

test('cada rango nombra el valor, con los límites dentro de lo normal', () => {
  assert.deepEqual([23, 24, 38, 39].map((v) => nombreEn(g.rangos[0]!, v)), ['Frecuente', 'Normal', 'Normal', 'Infrecuente']);
  assert.deepEqual([20, 21, 35, 36].map((v) => nombreEn(g.rangos[1]!, v)), ['Muy frecuente', 'Normal', 'Normal', 'Poco frecuente']);
});

test('la frase dice si los rangos coinciden o no', () => {
  assert.equal(fraseDeValor(g, 28), 'Con 28 días, el ciclo es normal con los dos rangos.');
  assert.equal(fraseDeValor(g, 22), 'Con 22 días, el ciclo es frecuente según FIGO y normal según otros textos.');
  assert.equal(fraseDeValor(g, 37), 'Con 37 días, el ciclo es normal según FIGO y poco frecuente según otros textos.');
});
