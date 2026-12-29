import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Fuente } from '../src/data/leccion.ts';
import type { PreguntaPractica } from '../src/data/practica.ts';
import type { Leccion } from './lecciones.ts';
import { revisarPractica } from './reglas-practica.ts';

const FUENTES = new Map(['a', 'b'].map((id) => [id, { id, tipo: 'evidencia' } as Fuente]));
const buena: PreguntaPractica = {
  id: 'p', tema: 'l', nivel: 'basico', dificultad: 'baja', tipo: 'concepto', enunciado: '¿?', fuentes: ['a'], seccion: 'detalle',
  opciones: [
    { id: '1', texto: 'uno cierto', correcta: true, porque: 'sí' }, { id: '2', texto: 'dos falsos', porque: 'no' },
    { id: '3', texto: 'tres falsos', porque: 'no' }, { id: '4', texto: 'otro falso', porque: 'no' },
  ],
};
const [correcta, ...falsas] = buena.opciones;
const revisar = (cambio: object, estado = 'borrador'): string => revisarPractica({
  campos: { id: 'l', nivel: 'basico', fuentes: 'a, b' }, cuerpo: '## Uno\n\n### Detalle\n\nTexto', graficas: {},
  practica: { estado, preguntas: [{ ...buena, ...cambio }] },
} as unknown as Leccion, FUENTES).join('\n');

test('una pregunta completa pasa, y una lección sin banco también', () => {
  assert.equal(revisar({}), '');
  assert.deepEqual(revisarPractica({ practica: null } as Leccion, FUENTES), []);
});

test('exige una sola correcta entre cuatro opciones, cada una con su justificación', () => {
  assert.match(revisar({ opciones: falsas }), /4 opciones[^]*una sola opción correcta/);
  assert.match(revisar({ opciones: buena.opciones.map((o) => ({ ...o, correcta: true })) }), /una sola opción correcta/);
  assert.match(revisar({ opciones: [correcta, ...falsas.map((o) => ({ ...o, porque: '' }))] }), /no tiene justificación/);
});

test('exige fuente de la lección y un apartado que exista', () => {
  assert.match(revisar({ fuentes: [] }), /necesita "fuentes"/);
  assert.match(revisar({ fuentes: ['z'] }), /necesita "fuentes"/);
  assert.match(revisar({ seccion: 'otra' }), /no está en la lección/);
});

test('una cifra exige dos fuentes', () => {
  const opciones = [{ ...correcta, porque: 'Son 8 días.' }, ...falsas];
  assert.match(revisar({ opciones }), /dato crítico/);
  assert.equal(revisar({ opciones, fuentes: ['a', 'b'] }), '');
});

test('rechaza pistas: correcta más larga, comodines y opciones nombradas por su letra', () => {
  assert.match(revisar({ opciones: [{ ...correcta, texto: 'una correcta larga' }, ...falsas] }), /la más larga/);
  assert.match(revisar({ opciones: [correcta, ...falsas.slice(1), { id: '2', texto: 'Todas las anteriores', porque: 'no' }] }), /comodín/);
  assert.match(revisar({ opciones: [{ ...correcta, porque: 'La opción A es cierta.' }, ...falsas] }), /por su letra/);
});

test('el estado del banco, los datos ausentes y las gráficas inexistentes se detectan', () => {
  assert.match(revisar({}, 'listo'), /"estado"/);
  assert.match(revisar({ opciones: undefined }), /datos obligatorios/);
  assert.match(revisar({ tipo: 'grafica' }), /llevan gráfica/);
  assert.match(revisar({ tipo: 'grafica', grafica: { id: 'x', descripcion: 'd' } }), /no existe/);
});

test('las variantes cumplen las mismas reglas, son cuatro o más, con dos casos y sin repetirse', () => {
  const variante = (n: number, cambio: object = {}) => ({
    id: `v${n}`, tipo: n > 2 ? 'caso' : 'concepto', enunciado: `¿Forma ${n}?`,
    opciones: buena.opciones.map((o) => (o.correcta ? { ...o, texto: `cierto ${n}` } : o)), ...cambio,
  });
  const cuatro = [1, 2, 3, 4].map((n) => variante(n));
  assert.equal(revisar({ variantes: cuatro }), '');
  assert.match(revisar({ variantes: cuatro.slice(1) }), /al menos 4 variantes/);
  assert.match(revisar({ variantes: cuatro.map((v) => ({ ...v, tipo: 'concepto' })) }), /casos clínicos/);
  assert.match(revisar({ variantes: [...cuatro, variante(4)] }), /mismo id[^]*mismo enunciado/);
  assert.match(revisar({ variantes: cuatro.map((v) => ({ ...v, opciones: buena.opciones })) }), /escrita igual/);
  assert.match(revisar({ variantes: [...cuatro, variante(5, { opciones: falsas })] }), /variante "v5": necesita 4 opciones/);
});
