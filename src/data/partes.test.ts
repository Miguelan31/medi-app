import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { compilar } from '../../scripts/compilar.ts';
import { leerFuentes, leerLecciones, leerTemarios } from '../../scripts/lecciones.ts';
import type { Lectura } from './esquema.ts';
import type { Leccion, Seccion } from './leccion.ts';
import { cuantasLeidas, citadas, dividir, leidasAlAbrir, parteCon, porSeguir, unirLectura } from './partes.ts';

const seccion = (id: string, ...subtitulos: string[]): Seccion => ({ id, titulo: id, bloques: subtitulos.map((s) => ({ tipo: 'subtitulo', id: s, texto: s })) });
const PARTES = dividir([seccion('que-vas-a-poder-explicar'), seccion('idea-central'), seccion('dos', 'dos-a'), seccion('tres'), seccion('resumen')]);
const lectura = (punto: string, vistos?: string[], terminada = false): Lectura => ({ leccion: 'a', seccion: punto, dentro: 0.5, terminada, fecha: '2026-01-01', ...(vistos && { vistos }) });
const leidas = (l?: Lectura): string[] => [...leidasAlAbrir(PARTES, l)];

test('cada apartado es una parte y lo que se va a poder explicar cierra "Idea central"', () => {
  assert.deepEqual(PARTES.map((p) => p.id), ['idea-central', 'dos', 'tres', 'resumen']);
  assert.deepEqual(PARTES[0]?.bloques, [{ tipo: 'subtitulo', id: 'que-vas-a-poder-explicar', texto: 'Al terminar vas a poder explicar' }]);
  assert.deepEqual(dividir([seccion('que-vas-a-poder-explicar'), seccion('otra')]).map((p) => p.id), ['que-vas-a-poder-explicar', 'otra']);
});

test('una consulta encuentra la parte por su apartado o su subtítulo', () => {
  assert.equal(parteCon(PARTES, 'dos-a')?.id, 'dos');
  assert.equal(parteCon(PARTES, 'que-vas-a-poder-explicar')?.id, 'idea-central');
  assert.equal(parteCon(PARTES, 'no-existe'), undefined);
  assert.equal(parteCon(PARTES, undefined), undefined);
});

test('los apartados vistos pasan a partes leídas; en "Idea central" basta uno de los dos', () => {
  assert.deepEqual(leidas(lectura('dos', ['que-vas-a-poder-explicar', 'dos'])), ['idea-central', 'dos']);
  assert.deepEqual(leidas(lectura('dos', ['idea-central'])), ['idea-central']);
  assert.deepEqual(leidas(lectura('dos', [])), []);
  assert.deepEqual(leidas(), []);
});

test('una lectura sin vistos cuenta lo anterior a su punto', () => {
  assert.deepEqual(leidas(lectura('idea-central')), ['idea-central']);
  assert.deepEqual(leidas(lectura('tres')), ['idea-central', 'dos']);
  assert.equal(leidas(lectura('fuentes')).length, 4);
  assert.deepEqual(leidas(lectura('ya-no-existe')), []);
});

test('lo completado sigue completado aunque falten vistos', () => {
  assert.equal(leidas(lectura('preguntas', undefined, true)).length, 4);
  assert.equal(leidas(lectura('dos', ['dos'], true)).length, 4);
});

test('seguir abre la parte del punto guardado o la siguiente sin leer', () => {
  const sigue = (punto: string | undefined, ...ya: string[]) => porSeguir(PARTES, new Set(ya), punto)?.id;
  assert.equal(sigue(undefined), 'idea-central');
  assert.equal(sigue('que-vas-a-poder-explicar'), 'idea-central');
  assert.equal(sigue('dos', 'idea-central'), 'dos');
  assert.equal(sigue('dos', 'idea-central', 'dos'), 'tres');
  assert.equal(sigue('resumen', 'resumen', 'dos'), 'idea-central');
  assert.equal(sigue('dos', 'idea-central', 'dos', 'tres', 'resumen'), undefined);
});

test('guardar une lo leído en dos pestañas y no quita lo completado', () => {
  assert.deepEqual(unirLectura(lectura('dos', ['dos'], true), lectura('tres', ['tres'])), lectura('tres', ['dos', 'tres'], true));
  assert.equal(unirLectura(undefined, lectura('dos')).vistos, undefined);
});

const raiz = new URL('../../', import.meta.url).pathname;
const { archivos } = compilar(leerTemarios(`${raiz}content`), leerLecciones(`${raiz}content`), leerFuentes(readFileSync(`${raiz}docs/fuentes.md`, 'utf8')), true);
const lecciones = Object.entries(archivos).filter(([a]) => a.startsWith('lecciones/')).map(([, t]) => JSON.parse(t) as Leccion);

test('en todas las lecciones, también en borrador, cada fuente sale en alguna parte y cada pregunta encuentra la suya', () => {
  assert.equal(lecciones.length, readdirSync(`${raiz}content/ginecologia-obstetricia/basico`).length);
  for (const { id, secciones, fuentes, preguntas } of lecciones) {
    const partes = dividir(secciones);
    assert.equal(partes.length, secciones.length - 1, id);
    const usadas = new Set(partes.flatMap((p) => citadas(p.bloques)));
    assert.deepEqual(fuentes.filter((f) => !usadas.has(f.id)).map((f) => f.id), [], id);
    assert.deepEqual(preguntas.filter((p) => !parteCon(partes, p.seccion)).map((p) => p.id), [], id);
  }
});

test('partes leídas sin abrir la lección: "Idea central" une dos apartados', () => {
  const lectura = { leccion: 'a', seccion: 'x', dentro: 0, terminada: false, fecha: '' };
  assert.equal(cuantasLeidas({ ...lectura, vistos: ['que-vas-a-poder-explicar', 'idea-central', 'utero'] }), 2);
  assert.equal(cuantasLeidas(lectura), undefined);
});
