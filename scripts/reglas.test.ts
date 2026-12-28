import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leerFrontmatter, leerFuentes, type Leccion } from './lecciones.ts';
import { validar } from './reglas.ts';

// Textos inventados para probar el validador: no son contenido médico.
const FUENTES = leerFuentes(`| id | título | organización | año | oficial | enlace |
| --- | --- | --- | --- | --- | --- |
| guia-a | Guía A | Org | 2024 | no | https://example.org/a |
| guia-b | Guía B | Org | 2023 | no | https://example.org/b |
| norma-c | Norma C | Org | 2020 | sí | https://example.org/c |`);
const HOY = new Date('2026-01-01T00:00:00Z');

function leccion(campos: Record<string, string> = {}, cuerpo = 'Texto de prueba [^guia-a].'): Leccion {
  return {
    ruta: ['etica-medica', 'basico', 'prueba'],
    campos: {
      id: 'prueba', titulo: 'Prueba', materia: 'etica-medica', nivel: 'basico', orden: '1',
      minutos: '5', estado: 'verificado', revisado: '2025-12-01', fuentes: 'guia-a', ...campos,
    },
    cuerpo,
    preguntas: [{ id: 'p1', pregunta: '¿?', respuesta: 'Sí', fuentes: ['guia-a'] }],
  };
}
const errores = (l: Leccion): string => validar([l], FUENTES, HOY).errores.join('\n');

test('acepta una lección verificada completa', () => assert.equal(errores(leccion()), ''));

test('falla si a una verificada le falta cualquier campo', () => {
  for (const campo of Object.keys(leccion().campos)) {
    assert.notEqual(errores(leccion({ [campo]: '' })), '', campo);
  }
});

test('a un borrador incompleto solo le avisa', () => {
  const { errores: e, avisos } = validar([leccion({ estado: 'borrador', fuentes: '', revisado: '' })], FUENTES, HOY);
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
  assert.match(validar([leccion(), leccion()], FUENTES, HOY).errores.join(), /ya lo usa/);
  assert.match(errores({ ...leccion(), preguntas: [{ id: 'p1' }] }), /falta "respuesta"/);
  assert.match(errores({ ...leccion(), preguntas: undefined }), /preguntas\.json/);
});

test('lee el encabezado con dos puntos dentro del valor', () => {
  assert.equal(leerFrontmatter('---\ntitulo: Uno: dos\n---\nTexto').campos.titulo, 'Uno: dos');
});
