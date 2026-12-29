import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leerTope, resumirRepasos } from './agenda.ts';
import { sumarDias } from './dia.ts';
import type { Repaso } from './esquema.ts';
import type { FichaLeccion } from './ficha.ts';
import { responder } from './repaso.ts';

const HOY = '2026-03-10';
const IDS = Array.from({ length: 15 }, (_, i) => String(i));
const ficha = (id: string): FichaLeccion => ({
  id, titulo: id, nivel: 'basico', modulo: 'anatomia-fisiologia', orden: 1,
  publicada: { minutos: 5, partes: 3, preguntas: IDS, archivo: '', revisado: '', borrador: false }, practica: { preguntas: IDS, casos: [], conceptos: [], archivo: '', borrador: false },
});
const TEMARIO = ['a', 'b', 'c', 'd'].map(ficha);
const fila = (leccion: string, pregunta: string, dia: string, nota: 1 | 3 = 3, tipo: 'memoria' | 'practica' = 'memoria'): Repaso =>
  responder(undefined, { tipo, leccion, pregunta }, nota, dia);
const suma = (n: number[]): number => n.reduce((a, b) => a + b, 0);
const agenda = (filas: Repaso[], tope = 20, hoy = HOY) => resumirRepasos(TEMARIO, filas, tope, hoy);

test('atraso de 30 días: cada día muestra hasta el tope y el resto pasa a los siguientes', () => {
  let filas = TEMARIO.flatMap((t) => IDS.map((p) => fila(t.id, p, sumarDias(HOY, -33))));
  const vistas = new Set<string>();
  for (const [dia, quedan] of [[0, 40], [1, 20], [2, 0]] as const) {
    const hoy = sumarDias(HOY, dia);
    const a = agenda(filas, 20, hoy);
    assert.deepEqual([a.cola.length, a.resto, a.minutos], [20, quedan, 10]);
    for (const r of a.cola) {
      assert.ok(!vistas.has(r.id));
      vistas.add(r.id);
      filas = filas.map((f) => (f.id === r.id ? responder(f, f, 3, hoy) : f));
    }
    assert.equal(agenda(filas, 20, hoy).cola.length, 0);
    // Subir el tope el mismo día trae más; bajarlo no da error.
    assert.equal(agenda(filas, 30, hoy).cola.length, Math.min(10, quedan));
    assert.equal(agenda(filas, 10, hoy).cola.length, 0);
  }
  assert.equal(vistas.size, 60);
});

test('primero lo que está más cerca de olvidarse, con los temas mezclados', () => {
  const vieja = fila('d', '9', sumarDias(HOY, -60));
  const cola = agenda([...['a', 'b', 'c'].flatMap((t) => IDS.map((p) => fila(t, p, sumarDias(HOY, -5)))), vieja]).cola;
  assert.equal(cola[0]?.id, vieja.id);
  assert.ok(cola.every((r, i) => r.leccion !== cola[i - 1]?.leccion));
  assert.deepEqual(new Set(cola.map((r) => r.leccion)), new Set(['a', 'b', 'c', 'd']));
});

test('el tope cuenta solo lo que tocaba, una vez, aunque después se falle', () => {
  const tocaba = fila('a', '1', sumarDias(HOY, -3));
  const pendientes = IDS.map((p) => fila('b', p, sumarDias(HOY, -3)));
  const hecha = responder(responder(tocaba, tocaba, 3, HOY), tocaba, 1, HOY);
  const porGusto = responder(fila('c', '1', sumarDias(HOY, -1)), { tipo: 'memoria', leccion: 'c', pregunta: '1' }, 3, HOY);
  assert.deepEqual([hecha.tocaba, porGusto.tocaba], [true, false]);
  assert.equal(agenda([hecha, porGusto, fila('d', '1', HOY), ...pendientes], 10).cola.length, 9);
});

test('una pregunta que ya no existe se ignora y no cuenta en ningún total', () => {
  const huerfanas = [fila('a', 'borrada', '2026-01-01'), fila('z', '1', '2026-01-01', 1), fila('z', '1', '2026-01-01', 3, 'practica')];
  assert.deepEqual(agenda(huerfanas), {
    tope: 20, cola: [], minutos: 1, resto: 0, dias: [0, 0, 0, 0, 0, 0, 0], proximo: undefined, temas: [], memoria: { dominadas: 0, bien: 0, reforzar: 0 },
  });
  const con = agenda([...huerfanas, fila('a', '1', HOY)]);
  assert.deepEqual(con.temas.map((t) => [t.ficha.id, t.recuerda, t.frase, t.ultimo]), [['a', { hechas: 1, total: 1 }, 'bien', HOY]]);
  assert.equal(suma(con.dias), 1);
});

test('la semana: hoy y seis días más, incluye lo que hoy no cabe y no pasa del tope', () => {
  const filas = [fila('a', '1', HOY), fila('a', '2', HOY, 1), { ...fila('a', '3', HOY), vence: sumarDias(HOY, 8) }];
  const a = agenda(filas);
  assert.deepEqual([a.dias.length, a.dias[1], suma(a.dias), a.proximo], [7, 1, 2, sumarDias(HOY, 1)]);
  const atrasadas = TEMARIO.flatMap((t) => IDS.map((p) => fila(t.id, p, '2026-01-01')));
  assert.deepEqual(agenda(atrasadas).dias, [20, 20, 20, 0, 0, 0, 0]);
  assert.equal(agenda(atrasadas).proximo, sumarDias(HOY, 1));
  assert.deepEqual(agenda([...atrasadas, ...IDS.flatMap((p) => TEMARIO.map((t) => fila(t.id, p, HOY, 1, 'practica')))], 10).dias, Array(7).fill(10));
  assert.equal(agenda([{ ...fila('a', '3', HOY), vence: sumarDias(HOY, 8) }]).proximo, sumarDias(HOY, 8));
});

test('el tope guardado solo admite las opciones de la app', () => {
  assert.deepEqual(['30', '7', undefined].map(leerTope), [30, 20, 20]);
});
