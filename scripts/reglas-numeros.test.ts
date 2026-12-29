import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leerSecciones } from './markdown.ts';
import { revisarNumeros } from './reglas-numeros.ts';

const svg = (...n: number[]): string => n.map((x) => `<text class="il-num-t" x="1">${x}</text>`).join('');
const LISTA = '- **Uno:** a.\n- **Dos:** b.\n- **Tres:** c.';
const revisar = (cuerpo: string, ...n: number[]): string => revisarNumeros({ cuerpo, graficos: { 'x.svg': svg(...n) } }).join('\n');

test('cada número tiene su fila y cada fila numerada está en el dibujo', () => {
  const con = (lista: string) => `![P](ilustracion:x numerada)\n\n${lista}`;
  assert.equal(revisar(con(LISTA), 1, 3, 2, 1), '');
  assert.match(revisar(con(LISTA), 1, 2, 3, 4), /número 4 .* no tiene fila/);
  assert.match(revisar(con(`${LISTA}\n- Cuatro.`), 1, 2, 3), /fila 4 no está/);
  assert.equal(revisar(con(`${LISTA}\n- Cuatro. {sin-numero}`), 1, 2, 3), '');
  assert.equal(revisar(con('| A | B |\n| --- | --- |\n| 1 | a |\n| 2 | b |\n| 3 | c |'), 1, 2, 3), '');
  assert.match(revisar(con('- Uno.\n- Dos.'), 1, 2), /tres filas/);
});

test('el dibujo numerado va justo antes de su lista y siempre se marca', () => {
  assert.match(revisar(`![P](ilustracion:x numerada)\n\nTexto.\n\n${LISTA}`, 1, 2, 3), /justo antes/);
  assert.match(revisar(`![P](ilustracion:x)\n\n${LISTA}`, 1, 2, 3), /lleva números/);
  assert.match(revisar('![P](ilustracion:x numerado)'), /mal escrita/);
  assert.equal(revisar(`![P](ilustracion:x)\n\n${LISTA}`), '');
});

test('al compilar, la lista o la tabla recibe sus números y las marcas no se leen', () => {
  const tabla = '| Paso {en-fila} | A | B |\n| --- | --- | --- |\n| Uno | a | b |\n| Dos | a | b {sin-numero} |\n| Tres | a | b |';
  const [s] = leerSecciones(`## S\n\n![P](ilustracion:x numerada compara)\n\n${tabla}\n\n${LISTA}`, { 'ilustracion:x': 'svg' });
  const [dibujo, primera, lista] = s?.bloques ?? [];
  assert.deepEqual(dibujo, { tipo: 'ilustracion', pie: 'P', svg: 'svg', numerada: true });
  assert.ok(primera?.tipo === 'tabla' && lista?.tipo === 'lista');
  assert.deepEqual([primera.numeros, primera.compara, primera.enFila, lista.numeros], [[1, null, 2], true, true, undefined]);
  assert.doesNotMatch(JSON.stringify(s), /\{(?:sin|en)-/);
});
