import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compilar } from './compilar.ts';
import { leerTemario, type Leccion } from './lecciones.ts';
import { leerFragmentos, leerSecciones } from './markdown.ts';

const TEMARIO = leerTemario('ginecologia-obstetricia', '## Básico\n1. a | A\n2. b | B');
const leccion = (id: string, estado: string): Leccion => ({
  ruta: [], campos: { id, estado, minutos: '5', fuentes: 'x' }, cuerpo: '## Uno\n\nSECRETO',
  preguntas: [{ id: 'p1' }], graficos: {}, imagenes: {}, graficas: {}, practica: null,
});

test('un borrador nunca llega a la app publicada', () => {
  const lecciones = [leccion('a', 'borrador'), leccion('b', 'verificado')];
  const publicada = compilar(TEMARIO, lecciones, []);
  assert.deepEqual(publicada.temario.map((l) => Boolean(l.publicada)), [false, true]);
  assert.equal(Object.keys(publicada.archivos).length, 1);
  const local = compilar(TEMARIO, lecciones, [], true);
  assert.deepEqual(local.temario.map((l) => l.publicada?.borrador), [true, false]);
});

test('el banco de Práctica en borrador no llega a la app publicada, aunque su lección sí', () => {
  const con = (estado: string) => [{ ...leccion('b', 'verificado'), practica: { estado, preguntas: [{ id: 'q', enunciado: 'BANCO', opciones: [], fuentes: [] }] } }];
  const publicada = compilar(TEMARIO, con('borrador'), []);
  assert.ok(publicada.temario[1]?.publicada && !publicada.temario[1].practica);
  assert.doesNotMatch(JSON.stringify(publicada), /BANCO|"q"/);
  assert.equal(compilar(TEMARIO, con('borrador'), [], true).temario[1]?.practica?.borrador, true);
  assert.deepEqual(compilar(TEMARIO, con('verificado'), []).temario[1]?.practica?.preguntas, ['q']);
});

test('agrupa citas seguidas y quita la marca de dato crítico', () => {
  assert.deepEqual(leerFragmentos('El **ciclo** dura [^a][^b]. Fin {critico}'), [
    'El ', { fuerte: 'ciclo' }, ' dura', { citas: ['a', 'b'] }, '. Fin',
  ]);
});

test('convierte los enlaces a otras lecciones', () => {
  assert.deepEqual(leerFragmentos('Ver [el ciclo](leccion:ciclo-menstrual) [^a].'), ['Ver ', { texto: 'el ciclo', enlace: 'ciclo-menstrual' }, { citas: ['a'] }, '.']);
});

test('la ilustración sale con la ruta definitiva de su dibujo, que se copia aparte', () => {
  const l: Leccion = {
    ...leccion('b', 'verificado'), cuerpo: '## Uno\n\n![Pie](ilustracion:utero)',
    graficos: { 'utero.svg': '<svg><image href="utero.webp"/></svg>' }, imagenes: { 'utero.webp': { origen: 'x/utero.webp', peso: 1, huella: 'abc' } },
  };
  const { archivos, imagenes } = compilar(TEMARIO, [l], []);
  assert.deepEqual(imagenes, { 'ilustraciones/b-utero.abc.webp': 'x/utero.webp' });
  const { secciones } = JSON.parse(Object.values(archivos)[0] ?? '');
  assert.deepEqual(secciones[0].bloques, [{ tipo: 'ilustracion', pie: 'Pie', svg: '<svg><image data-href="ilustraciones/b-utero.abc.webp"/></svg>' }]);
});

test('convierte cada tipo de bloque', () => {
  const texto = '## 1. Título\n\nPárrafo\nseguido\n\n### Sub\n\n- a\n- b\n\n1. c\n\n| X | Y |\n| - | - |\n| 1 | 2 [^a] {critico} |\n\n![Pie](g.svg)';
  const [seccion] = leerSecciones(texto, { 'g.svg': '<svg/>' });
  assert.equal(seccion?.id, '1-titulo');
  assert.deepEqual(seccion?.bloques.map((b) => b.tipo), ['parrafo', 'subtitulo', 'lista', 'lista', 'tabla', 'grafico']);
  const tabla = seccion?.bloques[4];
  assert.deepEqual(tabla?.tipo === 'tabla' && tabla.filas, [[['1'], ['2', { citas: ['a'] }]]]);
});

test('una variante sin aprobar no sale en la app publicada', () => {
  const variante = (id: string, borrador?: true) => ({ id, tipo: 'caso', enunciado: id, opciones: [], ...(borrador && { borrador }) });
  const con = [{ ...leccion('b', 'verificado'), practica: { estado: 'verificado', preguntas: [{ id: 'q', tipo: 'concepto', enunciado: 'BANCO', opciones: [], fuentes: [], variantes: [variante('LISTA'), variante('PENDIENTE', true)] }] } }];
  const publicada = JSON.stringify(compilar(TEMARIO, con, []).archivos);
  assert.ok(publicada.includes('LISTA') && !publicada.includes('PENDIENTE') && !publicada.includes('borrador'));
  assert.ok(JSON.stringify(compilar(TEMARIO, con, [], true).archivos).includes('PENDIENTE'));
});
