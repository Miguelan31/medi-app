import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Grafica } from '../src/data/grafica.ts';
import { conRutas } from './dibujos-graficas.ts';
import type { Leccion } from './lecciones.ts';
import { revisarGraficas } from './reglas-graficas.ts';

// Datos inventados para probar el validador: no son contenido médico.
const respaldo = [{ fuente: 'guia-a', seccion: 'Apartado 1' }];
const comun = { titulo: 'T', leer: 'L', practica: 'P', practicaRespaldo: respaldo, nota: 'N' };
const etapa = { nombre: 'E', estado: 'S', texto: 'T', clave: 'C', corto: 'K', pines: [], respaldo };
const etapas = (cambio: object = {}) => ({ ...comun, tipo: 'etapas', imagen: 'tira', descripcion: 'D', etapas: [etapa, { ...etapa, nombre: 'F' }], ...cambio });
const opcion = { nombre: 'O', objeto: 'diu', hasta: 72, texto: 'T', despues: 'D', respaldo };
const plazos = (cambio: object = {}) => ({ ...comun, tipo: 'plazos', pregunta: 'P', eje: { hasta: 168, paso: 6, inicio: 24, marcas: [] }, opciones: [{ ...opcion, ...cambio }] });
const reto = (r: object) => ({ ...comun, tipo: 'reto', reto: r });
const carta = { nombre: 'C', porque: 'P', respaldo };
const revisar = (g: unknown, peso = 1000): string =>
  revisarGraficas({ campos: { fuentes: 'guia-a' }, cuerpo: '![G](grafica:g)', graficas: { g }, imagenes: { 'tira.webp': { origen: '', peso, huella: 'abc' } } } as unknown as Leccion).join('\n');

test('todo lo que afirma una gráfica para explorar lleva fuente y apartado', () => {
  assert.equal(revisar(etapas()), '');
  assert.equal(revisar(plazos()), '');
  assert.match(revisar(etapas({ etapas: [etapa, { ...etapa, respaldo: [] }] })), /necesita fuente y apartado/);
  assert.match(revisar(plazos({ respaldo: undefined })), /necesita fuente y apartado/);
  assert.match(revisar(reto({ forma: 'marcar', opciones: [{ ...carta, correcta: true, respaldo: [] }, carta] })), /necesita fuente y apartado/);
});

test('los dibujos existen y no pesan de más', () => {
  assert.match(revisar(etapas({ imagen: 'otra' })), /falta "otra.webp"/);
  assert.match(revisar(etapas(), 400 * 1024), /pasa de 300 KB/);
  assert.match(revisar(plazos({ objeto: 'nave' })), /falta el dibujo "nave"/);
});

test('un plazo cae en un paso del eje y dice qué pasa después', () => {
  assert.match(revisar(plazos({ hasta: 70 })), /no cae en un paso/);
  assert.match(revisar(plazos({ hasta: 200 })), /no cabe en el eje/);
  assert.match(revisar(plazos({ despues: undefined })), /qué pasa después/);
});

test('un reto se puede responder bien y también mal', () => {
  const bien = { ...carta, correcta: true };
  assert.equal(revisar(reto({ forma: 'marcar', opciones: [bien, carta] })), '');
  assert.match(revisar(reto({ forma: 'marcar', opciones: [bien, bien] })), /correctas y otras que no/);
  assert.match(revisar(reto({ forma: 'elegir', imagen: 'tira', descripcion: 'D', opciones: [bien, bien] })), /una sola correcta/);
  assert.match(revisar(reto({ forma: 'clasificar', grupos: ['A', 'B'], cartas: [{ ...carta, grupo: 0 }] })), /"B" queda vacío/);
});

test('al compilar, cada dibujo propio pasa a ser su ruta', () => {
  const { a, b } = conRutas({ a: etapas(), b: reto({ forma: 'elegir', imagen: 'tira', descripcion: 'D', opciones: [] }) } as unknown as Record<string, Grafica>, (id) => `ruta/${id}.webp`);
  assert.equal(a?.tipo === 'etapas' && a.imagen, 'ruta/tira.webp');
  assert.equal(b?.tipo === 'reto' && b.reto.forma === 'elegir' && b.reto.imagen, 'ruta/tira.webp');
});
