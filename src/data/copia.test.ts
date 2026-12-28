import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearCopia, leerCopia, nombreArchivo } from './copia.ts';
import type { Recuerdo } from './esquema.ts';

const recuerdo: Recuerdo = {
  id: 'p1', leccion: 'prueba', materia: 'etica-medica', recordada: true, fecha: '2026-01-01T00:00:00.000Z',
};
const copia = crearCopia({ recuerdos: [recuerdo], ajustes: [{ clave: 'a', valor: 'b' }] }, new Date('2026-01-02'));

test('lo exportado se puede importar sin perder nada', () => {
  assert.deepEqual(leerCopia(JSON.stringify(copia)), copia);
  assert.equal(nombreArchivo(copia), 'medi-app-progreso-2026-01-02.json');
});

test('rechaza archivos ajenos, dañados o de otra versión', () => {
  const con = (cambio: object): (() => unknown) => () => leerCopia(JSON.stringify({ ...copia, ...cambio }));
  assert.throws(() => leerCopia('hola'), /no se puede leer/);
  assert.throws(() => leerCopia('[]'), /no es una copia/);
  assert.throws(con({ tipo: 'otra' }), /no es una copia/);
  assert.throws(con({ version: 999 }), /más nueva/);
  assert.throws(con({ recuerdos: undefined }), /dañada/);
  assert.throws(con({ recuerdos: [{ ...recuerdo, materia: 'x' }] }), /dañada/);
});
