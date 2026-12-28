import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearCopia, leerCopia, nombreArchivo } from './copia.ts';
import { VERSION, type Lectura, type Recuerdo } from './esquema.ts';

const recuerdo: Recuerdo = {
  id: 'p1', leccion: 'prueba', materia: 'etica-medica', recordada: true, fecha: '2026-01-01T00:00:00.000Z',
};
const lectura: Lectura = { leccion: 'prueba', seccion: 's', dentro: 0.5, terminada: false, fecha: recuerdo.fecha };
const copia = crearCopia({ recuerdos: [recuerdo], ajustes: [{ clave: 'a', valor: 'b' }], lecturas: [lectura] }, new Date('2026-01-02'));

test('lo exportado se puede importar sin perder nada', () => {
  assert.deepEqual(leerCopia(JSON.stringify(copia)), copia);
  assert.equal(nombreArchivo(copia), 'medi-app-progreso-2026-01-02.json');
});

test('importa una copia de la versión 1 sin perder datos', () => {
  // Archivo tal como lo exportaba la fase 1: no lo actualices al cambiar el formato.
  const antigua = `{
    "tipo": "medi-app-progreso", "version": 1, "creada": "2026-12-28T12:00:00.000Z",
    "recuerdos": [
      { "id": "a/p1", "leccion": "a", "materia": "etica-medica", "recordada": true, "fecha": "2026-12-27T10:00:00.000Z" },
      { "id": "a/p2", "leccion": "a", "materia": "medicina-legal", "recordada": false, "fecha": "2026-12-28T10:00:00.000Z" }
    ],
    "ajustes": [{ "clave": "materia-actual", "valor": "etica-medica" }]
  }`;
  const original = JSON.parse(antigua);
  const leida = leerCopia(antigua);
  assert.deepEqual(leida.recuerdos, original.recuerdos);
  assert.deepEqual(leida.ajustes, original.ajustes);
  assert.deepEqual(leida.lecturas, []);
  assert.equal(leida.version, VERSION);
  assert.deepEqual(leerCopia(JSON.stringify(crearCopia(leida))).recuerdos, original.recuerdos);
});

test('rechaza archivos ajenos, dañados o de otra versión', () => {
  const con = (cambio: object): (() => unknown) => () => leerCopia(JSON.stringify({ ...copia, ...cambio }));
  assert.throws(() => leerCopia('hola'), /no se puede leer/);
  assert.throws(() => leerCopia('[]'), /no es una copia/);
  assert.throws(con({ tipo: 'otra' }), /no es una copia/);
  assert.throws(con({ version: 999 }), /más nueva/);
  assert.throws(con({ recuerdos: undefined }), /dañada/);
  assert.throws(con({ lecturas: undefined }), /dañada/);
  assert.throws(con({ recuerdos: [{ ...recuerdo, materia: 'x' }] }), /dañada/);
});
