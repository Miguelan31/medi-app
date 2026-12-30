import assert from 'node:assert/strict';
import { test } from 'node:test';
import { trazar } from '../src/data/esquemas.ts';
import type { Leccion } from './lecciones.ts';
import { leerSecciones } from './markdown.ts';
import { revisarGraficas } from './reglas-graficas.ts';

// Datos inventados para probar el validador: no son contenido médico.
const respaldo = [{ fuente: 'guia-a' }];
const comun = { titulo: 'T', leer: 'L', practica: 'P', practicaRespaldo: respaldo, nota: 'N', elige: 'E' };
const tramo = { nombre: 'A', desde: 1, hasta: 3, valor: 'V', texto: 'T', cinta: 'oro', respaldo };
const escala = (cambio: object = {}) => ({ ...comun, tipo: 'escala', eje: { desde: 0, hasta: 10, nombre: 'N', marcas: [0, 10] }, inicio: 'A', tramos: [{ ...tramo, ...cambio }] });
const revisar = (g: unknown, cuerpo = '## P\n\nTexto [^guia-a].\n\n![G](grafica:g)'): string =>
  revisarGraficas({ campos: { fuentes: 'guia-a' }, cuerpo, graficas: { g }, imagenes: { 'tira.webp': { origen: '', peso: 9, huella: 'a' } } } as unknown as Leccion).join('\n');

test('sin apartado, la fuente debe citarse en la misma parte del texto', () => {
  assert.equal(revisar(escala()), '');
  assert.match(revisar(escala(), '## Otra\n\nTexto [^guia-a].\n\n## P\n\n![G](grafica:g)'), /citar esa fuente en la misma parte/);
});

test('cada esquema cabe en su dibujo', () => {
  assert.match(revisar(escala({ hasta: 20 })), /no cabe en el eje/);
  assert.match(revisar({ ...escala(), inicio: 'Z' }), /no es un tramo/);
  const situacion = { boton: 'B', cuadros: [{ en: 5, nombre: 'C', texto: 'T' }], final: { titulo: 'F', texto: 'T' }, respaldo };
  assert.match(revisar({ ...comun, tipo: 'alternar', imagen: 'tira', cuadros: 2, situaciones: [situacion, situacion] }), /un cuadro que no existe/);
  assert.match(revisar({ ...comun, tipo: 'reparto', partes: [{ cuantos: 7, nombre: 'N', objeto: 'diu', texto: 'T', respaldo }] }), /suman 7, no 10/);
});

test('una curva pasa por sus puntos sin pasarse de ellos', () => {
  assert.equal(trazar([[0, 5], [10, 20]]), 'M0 5C5 5 5 20 10 20');
});

test('una tabla recibe su formato, sus filas clave y su dibujo', () => {
  const [s] = leerSecciones('## P\n\n| Rasgo {contraste} {dibujo:x} | A | B |\n| --- | --- | --- |\n| Uno | a | b |\n| Dos {clave} | a | b |', { 'dibujo:x': 'ruta.webp' });
  const tabla = s?.bloques[0];
  assert.ok(tabla?.tipo === 'tabla');
  assert.deepEqual([tabla.modo, tabla.claves, tabla.dibujo, tabla.cabecera[0], tabla.filas[1]?.[0]], ['contraste', [1], 'ruta.webp', ['Rasgo'], ['Dos']]);
});
