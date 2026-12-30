import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Leccion } from './lecciones.ts';
import { leerSecciones } from './markdown.ts';
import { revisarGraficas } from './reglas-graficas.ts';

// Datos inventados para probar el validador: no son contenido médico.
const respaldo = [{ fuente: 'guia-a', seccion: 'Apartado 1' }];
const rangos = (cambio: object = {}) => ({
  tipo: 'rangos', titulo: 'T', leer: 'L', practica: 'P', practicaRespaldo: respaldo, unidad: 'días', nota: '', frase: 'F', fraseRespaldo: respaldo,
  eje: { desde: 0, hasta: 10, marcas: [] }, rangos: [{ id: 'r', nombre: 'R', desde: 2, hasta: 8, detalle: '', respaldo, ...cambio }],
});
const curvas = (estados: object, puntos: object = { a: {} }, caso: object = {}) => ({
  tipo: 'curvas', titulo: 'T', leer: 'L', practica: 'P', practicaRespaldo: respaldo, series: [{ id: 'a' }], visibles: ['a'],
  casos: [{ id: 'c', bandas: [], curvas: puntos, momentos: [{ x: 1, nombre: 'M', respaldo, estados }], ...caso }],
});
const revisar = (g: unknown, cuerpo = '![G](grafica:g)'): string =>
  revisarGraficas({ campos: { fuentes: 'guia-a' }, cuerpo, graficas: g && { g } } as unknown as Leccion).join('\n');

test('acepta gráficas con respaldo completo', () => {
  assert.equal(revisar(rangos()), '');
  assert.equal(revisar(curvas({ a: { estado: 'alta', respaldo } })), '');
});

test('rechaza cualquier dato sin fuente declarada o sin apartado', () => {
  assert.match(revisar(rangos({ respaldo: [] })), /necesita fuente y apartado/);
  assert.match(revisar(rangos({ respaldo: [{ fuente: 'guia-a', seccion: '' }] })), /necesita fuente y apartado/);
  assert.match(revisar(rangos({ respaldo: [{ fuente: 'otra', seccion: 'X' }] })), /no está en "fuentes"/);
  assert.match(revisar(curvas({ a: { estado: 'alta', respaldo: [] } })), /necesita fuente y apartado/);
});

test('rechaza formas imposibles, gráficas ausentes y sin usar', () => {
  assert.match(revisar(rangos({ hasta: 20 })), /no cabe en el eje/);
  assert.match(revisar(rangos({ promedio: 9 })), /fuera de su rango/);
  assert.match(revisar(curvas({ a: { estado: 'media', respaldo } })), /no existe/);
  assert.match(revisar(curvas({ a: { estado: 'alta', respaldo } }, {})), /no curva/);
  assert.match(revisar({ tipo: 'curvas' }), /datos obligatorios/);
  assert.match(revisar(rangos(), 'Texto'), /no aparece en el texto/);
  assert.match(revisar(undefined), /tiene errores/);
  assert.match(revisar(rangos(), '![G](grafica:g) ![H](grafica:h)'), /falta la gráfica "h"/);
});

test('los textos y el inicio de un caso también se revisan', () => {
  assert.equal(revisar(curvas({}, {}, { inicio: 'M', practica: 'P', practicaRespaldo: respaldo })), '');
  assert.match(revisar(curvas({}, {}, { practica: 'P' })), /necesita fuente y apartado/);
  assert.match(revisar(curvas({}, {}, { inicio: 'X' })), /no existe/);
});

test('cada gráfica explica lo que se ve', () => {
  const con = (cambio: object): string => revisar({ ...rangos(), ...cambio });
  assert.match(con({ frase: undefined }), /falta "frase"/);
  assert.match(con({ fraseRespaldo: undefined }), /la frase necesita fuente/);
  const ejemplos = { pregunta: '¿?', que: 'x', valores: [3] };
  assert.match(con({ ejemplos }), /necesita "quien" y "fuera"/);
  const completo = { ...rangos({ quien: 'R', fuera: ['a', 'b'] }), ejemplos };
  assert.equal(revisar(completo), '');
  assert.match(revisar({ ...completo, ejemplos: { ...ejemplos, valores: [30] } }), /no cabe en el eje/);
  assert.match(revisar({ ...curvas({}), visibles: ['z'] }), /no es una serie/);
  assert.match(revisar(curvas({}, {}, { comparar: true })), /banda de referencia/);
});

test('un parámetro tiene una sola zona normal por escala y dice para quién es', () => {
  const zonas = [{ nombre: 'Normal', valor: 'hasta 8', normal: true }, { nombre: 'Más', valor: 'más de 8' }];
  const con = (cambio: object): string => {
    const { eje: _, rangos: __, frase: ___, fraseRespaldo: ____, ...comun } = rangos();
    return revisar({ ...comun, tipo: 'parametros', parametros: [{ nombre: 'P', mira: 'M', escalas: [{ zonas }], respaldo, ...cambio }] });
  };
  assert.equal(con({}), '');
  assert.match(con({ respaldo: [] }), /necesita fuente y apartado/);
  assert.match(con({ escalas: [{ zonas: zonas.slice(1) }] }), /una sola zona normal/);
  assert.match(con({ escalas: [{ zonas }, { zonas }] }), /para quién es/);
});

test('la gráfica llega a la lección como bloque', () => {
  const [s] = leerSecciones('## A\n\n![G](grafica:g)', {}, { g: rangos() as never });
  assert.equal(s?.bloques[0]?.tipo, 'interactiva');
});
