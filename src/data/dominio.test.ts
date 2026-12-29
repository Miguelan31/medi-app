import assert from 'node:assert/strict';
import { test } from 'node:test';
import { armarCuestionario, cuantasHay } from './cuestionario.ts';
import { sumarDias } from './dia.ts';
import { fraseDe, resumirMemoria } from './dominio.ts';
import type { Repaso } from './esquema.ts';
import type { FichaPublicada } from './ficha.ts';
import { responder } from './repaso.ts';

const HOY = '2026-03-10';
const fila = (pregunta: string, cambio: Partial<Repaso> = {}): Repaso =>
  ({ ...responder(undefined, { tipo: 'practica', leccion: 'a', pregunta }, 3, HOY), vence: sumarDias(HOY, 3), ...cambio });
const fallada = (p: string) => fila(p, { nota: 1, vence: sumarDias(HOY, 1) });
const toca = (p: string) => fila(p, { vence: HOY });
const dominada = (p: string) => fila(p, { estabilidad: 40, vence: sumarDias(HOY, 30) });

test('cada frase dice lo que pasa', () => {
  assert.equal(fraseDe([fallada('1'), fallada('2'), fila('3')], HOY), 'cuesta');
  assert.equal(fraseDe([toca('1'), fila('2'), fila('3')], HOY), 'toca');
  assert.equal(fraseDe([fila('1'), fila('2'), fila('3')], HOY), 'bien');
  assert.equal(fraseDe([dominada('1'), dominada('2'), fila('3')], HOY), 'domina');
  // Una sola fallada no basta para decir que cuesta.
  assert.equal(fraseDe([fallada('1')], HOY), 'toca');
  assert.deepEqual(resumirMemoria([dominada('1'), fila('2'), toca('3'), fallada('4')], HOY), { dominadas: 1, bien: 1, reforzar: 2 });
});

test('el cuestionario trae primero lo fallado, luego lo que toca, lo nuevo y lo sabido', () => {
  const ficha = {
    id: 'a', publicada: { preguntas: ['m1'] }, practica: { preguntas: ['1', '2', '3', '4', '5'] },
  } as unknown as FichaPublicada;
  const filas = [dominada('1'), fila('2'), toca('3'), fallada('4')];
  const armar = (n: number) => armarCuestionario(ficha, filas, HOY, n).map((g) => [g.nombre, g.preguntas.map((p) => p.pregunta)]);
  assert.equal(cuantasHay(ficha), 6);
  assert.deepEqual(armar(6), [['Las que fallaste', ['4']], ['Las que toca repasar', ['3']], ['Las que no has visto', ['5', 'm1']], ['Para mantener lo que sabes', ['1', '2']]]);
  assert.deepEqual(armar(3), [['Las que fallaste', ['4']], ['Las que toca repasar', ['3']], ['Las que no has visto', ['5']]]);
});
