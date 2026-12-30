import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { alAbrir, alRegresar, anotarSalida, AUSENCIA, entenderSitio, leerSitio, olvidarSitio, sitioPendiente, type Sitio } from './regreso.ts';

const almacen = new Map<string, string>();
globalThis.localStorage = {
  getItem: (k: string) => almacen.get(k) ?? null, setItem: (k: string, v: string) => void almacen.set(k, v), removeItem: (k: string) => void almacen.delete(k),
} as unknown as Storage;
const sitio: Sitio = { hash: '#/leccion/x/leer/a', y: 300, hora: 1000, titulo: 'X', detalle: 'Parte 1 de 3: A' };
beforeEach(olvidarSitio);

test('desde los 10 minutos se empieza en Hoy, con el sitio para seguir', () => {
  assert.equal(alAbrir(sitio.hash, 1000 + AUSENCIA - 1, sitio), false);
  assert.equal(sitioPendiente(), undefined);
  assert.equal(alAbrir(sitio.hash, 1000 + AUSENCIA, sitio), true);
  assert.equal(sitioPendiente(), sitio);
});

test('si el sistema cerró la app y abre en Hoy, también se ofrece, aunque haya pasado poco', () => {
  assert.equal(alAbrir('', 2000, sitio), false);
  assert.equal(sitioPendiente(), sitio);
});

test('un enlace a otra pantalla se respeta', () => {
  assert.equal(alAbrir('#/progreso', 1000 + 2 * AUSENCIA, sitio), false);
  assert.equal(sitioPendiente(), undefined);
});

test('un cuestionario a medida no sobrevive a cerrar la app, y no se ofrece', () => {
  assert.equal(alAbrir(sitio.hash, 1000 + AUSENCIA, { ...sitio, efimero: true }), true);
  assert.equal(sitioPendiente(), undefined);
});

test('salir desde Hoy conserva lo que se ofrecía; sin nada que ofrecer, borra lo viejo', () => {
  anotarSalida(sitio, false);
  alRegresar(sitio);
  anotarSalida(undefined, true);
  assert.deepEqual(leerSitio(), sitio);
  alRegresar(undefined);
  anotarSalida(undefined, true);
  assert.equal(leerSitio(), undefined);
});

test('un dato dañado se ignora', () => {
  for (const mal of [null, '', '{', '[]', 'null', JSON.stringify({ ...sitio, hash: 'https://otro.sitio' }), JSON.stringify({ ...sitio, y: 'a' })]) assert.equal(entenderSitio(mal), undefined);
});
