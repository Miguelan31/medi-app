import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leerFrontmatter, leerFuentes, leerTemario, type Leccion } from './lecciones.ts';
import { validar } from './reglas.ts';
import { revisarTemario } from './reglas-registro.ts';

// Textos inventados para probar el validador: no son contenido médico.
const FUENTES = leerFuentes(`| id | título | organización | año | tipo | evidencia | consulta | enlace | nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| guia-a | Guía A | Org | 2024 | evidencia | | 2025-12-01 | https://example.org/a | |
| guia-b | Guía B | Org | 2023 | educativo | | 2025-12-01 | https://example.org/b | |
| norma-c | Norma C | Org | 2020 | oficial | 1A | 2025-12-01 | https://example.org/c | Leída |`);
const TEMARIO = leerTemario('ginecologia-obstetricia', '## Básico\n### 1. Anatomía y fisiología\n1. prueba | Prueba\n2. otra | Otra: dos\n\n## Avanzado\n### 8. Infecciones\n1. final | Final');
const HOY = new Date('2026-01-01T00:00:00Z');

function leccion(campos: Record<string, string> = {}, cuerpo = 'Texto de prueba [^guia-a].'): Leccion {
  return {
    ruta: ['ginecologia-obstetricia', 'basico', 'prueba'],
    campos: {
      id: 'prueba', titulo: 'Prueba', materia: 'ginecologia-obstetricia', nivel: 'basico', orden: '1',
      minutos: '5', estado: 'verificado', revisado: '2025-12-01', fuentes: 'guia-a', ...campos,
    },
    cuerpo: `## Apartado\n\n${cuerpo}`,
    preguntas: [{ id: 'p1', tipo: 'comprension', pregunta: '¿?', respuesta: 'Sí', explicacion: 'Porque sí', fuentes: ['guia-a'], seccion: 'apartado' }],
    graficos: {}, imagenes: {}, graficas: {}, practica: null,
  };
}
const errores = (l: Leccion): string => validar([l], TEMARIO, FUENTES, HOY).errores.join('\n');

test('acepta una lección verificada completa', () => assert.equal(errores(leccion()), ''));

test('falla si a una verificada le falta cualquier campo', () => {
  for (const campo of Object.keys(leccion().campos)) {
    assert.notEqual(errores(leccion({ [campo]: '' })), '', campo);
  }
});

test('a un borrador incompleto solo le avisa', () => {
  const { errores: e, avisos } = validar([leccion({ estado: 'borrador', fuentes: '', revisado: '' })], TEMARIO, FUENTES, HOY);
  assert.deepEqual(e, []);
  assert.ok(avisos.length > 0);
});

test('rechaza fechas imposibles o futuras', () => {
  for (const revisado of ['2025-02-31', '2027-01-01', '01/12/2025']) {
    assert.match(errores(leccion({ revisado })), /fecha real/);
  }
});

test('rechaza fuentes sin registrar, sin declarar o sin citar', () => {
  assert.match(errores(leccion({ fuentes: 'guia-a, otra' }, 'Texto [^guia-a] [^otra].')), /no está en docs/);
  assert.match(errores(leccion({}, 'Texto [^guia-a] [^guia-b].')), /no está en el campo/);
  assert.match(errores(leccion({ fuentes: 'guia-a, guia-b' })), /no se cita/);
});

test('un dato crítico exige dos fuentes o una norma oficial', () => {
  assert.match(errores(leccion({}, 'Dato [^guia-a] {critico}')), /sin dos fuentes/);
  assert.equal(errores(leccion({ fuentes: 'guia-a, guia-b' }, 'Dato [^guia-a][^guia-b] {critico}')), '');
  assert.equal(
    errores(leccion({ fuentes: 'guia-a, norma-c' }, 'Texto [^guia-a].\n\nDato [^norma-c] {critico}')), '');
});

test('detecta cifras y leyes sin marcar', () => {
  for (const texto of ['Se usan 10 mg', 'Ocurre en 5 %', 'La Ley 1 lo dice', 'Según el artículo 3']) {
    assert.match(errores(leccion({}, `${texto} [^guia-a].`)), /sin marcar/, texto);
  }
  assert.match(errores(leccion({}, '- Texto [^guia-a].\n- Se usan 10 mg')), /sin marcar/);
});

test('las carpetas y el estado mandan también en borradores', () => {
  assert.match(errores(leccion({ nivel: 'avanzado', estado: 'borrador' })), /coincidir/);
  assert.match(errores(leccion({ estado: 'verificada' })), /borrador o verificado/);
});

test('rechaza ids repetidos y preguntas incompletas', () => {
  assert.match(validar([leccion(), leccion()], TEMARIO, FUENTES, HOY).errores.join(), /ya lo usa/);
  assert.match(errores({ ...leccion(), preguntas: [{ id: 'p1' }] }), /falta "respuesta"/);
  assert.match(errores({ ...leccion(), preguntas: [{ id: 'p1', seccion: 'otra' }] }), /apartado "otra" no está/);
  assert.match(errores({ ...leccion(), preguntas: undefined }), /preguntas\.json/);
});

test('la lección debe coincidir con su temario', () => {
  assert.match(errores(leccion({ orden: '2', estado: 'borrador' })), /orden 1/);
  assert.match(errores(leccion({ titulo: 'Distinto' })), /la titula "Prueba"/);
  const fuera = leccion({ id: 'nueva' });
  assert.match(errores({ ...fuera, ruta: ['ginecologia-obstetricia', 'basico', 'nueva'] }), /no está en el temario/);
  const nivel = leccion({ nivel: 'avanzado' });
  assert.match(errores({ ...nivel, ruta: ['ginecologia-obstetricia', 'avanzado', 'prueba'] }), /en el nivel "basico"/);
});

test('revisa ids, orden y niveles del temario', () => {
  assert.deepEqual(TEMARIO.map((t) => [t.nivel, t.modulo, t.orden, t.titulo]), [
    ['basico', 'anatomia-fisiologia', 1, 'Prueba'], ['basico', 'anatomia-fisiologia', 2, 'Otra: dos'], ['avanzado', 'infecciones', 1, 'Final'],
  ]);
  assert.deepEqual(revisarTemario(TEMARIO), []);
  const malo = revisarTemario(leerTemario('ginecologia-obstetricia', '## Raro\n1. a | A\n## Básico\n### 2. Mal\n1. a | A\n3. B |')).join();
  for (const x of [/nivel válido/, /id repetido/, /debería ser 2/, /minúsculas/, /falta el título/, /módulo válido/]) assert.match(malo, x);
});

test('las cifras de las respuestas también exigen dos fuentes', () => {
  const [q] = leccion().preguntas as [object];
  assert.match(errores({ ...leccion(), preguntas: [{ ...q, respuesta: 'Dura 5 días' }] }), /dato crítico/);
});

test('avisa si falta un gráfico', () => {
  const l = leccion({}, 'Texto [^guia-a].\n\n![Pie](curvas.svg)');
  assert.match(errores(l), /falta el gráfico/);
  assert.equal(errores({ ...l, graficos: { 'curvas.svg': '<svg/>' } }), '');
});

test('una ilustración necesita sus dos archivos y pesar 300 KB o menos', () => {
  const l = leccion({}, 'Texto [^guia-a].\n\n![Pie "con comillas"](ilustracion:utero)');
  const con = (svg?: string, peso?: number): string => errores({
    ...l, graficos: svg ? { 'utero.svg': svg } : {}, imagenes: peso ? { 'utero.webp': { origen: '', peso, huella: '' } } : {},
  });
  const svg = '<svg><title>Útero</title><image href="utero.webp"/></svg>';
  assert.equal(con(svg, 300 * 1024), '');
  assert.match(con(svg, 300 * 1024 + 1), /pasa de 300 KB/);
  assert.match(con(svg), /falta "utero.webp"/);
  assert.match(con(undefined, 1), /falta "utero.svg"/);
  assert.match(con(svg.replace('Útero', ''), 1), /necesita <title>/);
});

test('lee el encabezado con dos puntos dentro del valor', () => {
  assert.equal(leerFrontmatter('---\ntitulo: Uno: dos\n---\nTexto').campos.titulo, 'Uno: dos');
});

test('avisa, sin impedir publicar, si pasan más de 24 meses sin revisión', () => {
  const con = (revisado: string) => validar([leccion({ revisado })], TEMARIO, FUENTES, HOY);
  assert.match(con('2023-12-31').avisos.join(), /24 meses/);
  assert.deepEqual(con('2023-12-31').errores, []);
  assert.deepEqual(con('2024-01-01').avisos, []);
});

test('una fuente necesita tipo y fecha de consulta; el nivel de evidencia puede faltar', () => {
  assert.equal(FUENTES[0]?.evidencia, '');
  const con = (cambio: object) => validar([], [], [{ ...FUENTES[0]!, ...cambio }], HOY).errores.join();
  assert.equal(con({}), '');
  assert.match(con({ tipo: undefined }), /tipo debe ser/);
  assert.match(con({ consulta: '' }), /fecha de consulta/);
});

test('un enlace a otra lección debe llevar a una del temario', () => {
  assert.equal(errores(leccion({}, 'Ver [otra](leccion:otra) [^guia-a].')), '');
  assert.match(errores(leccion({}, 'Ver [nada](leccion:nada) [^guia-a].')), /enlaza la lección "nada"/);
});
