import assert from 'node:assert/strict';
import { test } from 'node:test';
import { seCompleta } from './avance.ts';
import { enBarra, faltanPorVer, porDebajo, recienVistos, vistosAlAbrir, type Medida } from './vistos.ts';

const APARTADOS = ['uno', 'dos', 'tres', 'resumen'];
const ALTO = 700;
/** Cada apartado mide 1000 px, salvo el resumen, de 400. */
const en = (arriba: number): Medida[] => APARTADOS.map((id, i) => ({ id, inicio: i * 1000 - arriba, fin: i * 1000 + (id === 'resumen' ? 400 : 1000) - arriba }));
const FINAL = 3400 - ALTO;

/** Baja de 100 en 100 px desde `desde` y devuelve lo visto, como hace la lección. */
function leer(desde: number, hasta: number, vistos: string[] = []): string[] {
  const todo = new Set([...vistos, ...recienVistos(en(desde), ALTO, new Set())]);
  for (let y = desde + 100; y <= hasta; y += 100) for (const id of recienVistos(en(y), ALTO, porDebajo(en(y - 100), ALTO))) todo.add(id);
  return APARTADOS.filter((id) => todo.has(id));
}
const faltan = (vistos: string[]): string[] => faltanPorVer(APARTADOS, new Set(vistos));
const lectura = (seccion: string, vistos?: string[]) => ({ leccion: 'a', seccion, dentro: 0, terminada: false, fecha: '2026-01-01', ...(vistos && { vistos }) });

test('leer seguido completa', () => {
  assert.deepEqual(faltan(leer(0, FINAL - 100)), ['resumen']);
  assert.equal(seCompleta(faltan(leer(0, FINAL)).length, false), true);
});

test('saltar al resumen no completa y deja pendiente lo que quedó en medio', () => {
  const vistos = leer(3000, 3000, leer(0, 400));
  assert.deepEqual(vistos, ['uno', 'resumen']);
  assert.deepEqual(faltan(vistos), ['dos', 'tres']);
  assert.equal(seCompleta(2, false), false);
  assert.equal(enBarra(100, 2), 99);
});

test('leer lo que faltaba completa, sin volver a bajar', () => {
  const vistos = leer(1000, 2300, leer(3000, 3000, leer(0, 400)));
  assert.deepEqual(faltan(vistos), []);
});

test('leer en dos sesiones completa', () => {
  const primera = leer(0, 1400);
  assert.deepEqual(primera, ['uno', 'dos']);
  const abre = vistosAlAbrir(APARTADOS, lectura('tres', primera));
  assert.deepEqual(faltan(leer(1800, FINAL, abre)), []);
});

test('una lectura antigua cuenta como vistos los apartados anteriores a su punto', () => {
  assert.deepEqual(vistosAlAbrir(APARTADOS, lectura('tres')), ['uno', 'dos']);
  assert.deepEqual(vistosAlAbrir(APARTADOS, lectura('fuentes')), APARTADOS);
  assert.deepEqual(vistosAlAbrir(APARTADOS, lectura('ya-no-existe')), []);
  assert.deepEqual(vistosAlAbrir(APARTADOS, undefined), []);
});
