import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { APARIENCIAS, CLAVE_APARIENCIA, CLAVE_RAPIDA, entender, esOscuro } from './apariencia.ts';
import { crearCopia, leerCopia } from './copia.ts';

test('sin elección, o con una desconocida, es Automático', () => {
  assert.deepEqual([undefined, null, '', 'sepia', 'claro', 'oscuro'].map(entender), ['automatico', 'automatico', 'automatico', 'automatico', 'claro', 'oscuro']);
});

/** El arranque no puede importar módulos: se ejecuta aquí para que decida igual que el resto de la app. */
test('el arranque decide lo mismo que la app', () => {
  const codigo = readFileSync(new URL('../arranque.js', import.meta.url), 'utf8');
  for (const guardada of [null, 'raro', ...APARIENCIAS.map((a) => a.id)]) {
    for (const sistema of [true, false]) {
      const dataset: Record<string, string> = {};
      let barra = '';
      const documento = {
        documentElement: { dataset },
        querySelector: () => ({ getAttribute: (n: string) => n, setAttribute: (_: string, v: string) => void (barra = v) }),
      };
      const almacen = { getItem: (clave: string) => (clave === CLAVE_RAPIDA ? guardada : null) };
      new Function('document', 'localStorage', 'matchMedia', codigo)(documento, almacen, () => ({ matches: sistema }));
      const tema = esOscuro(entender(guardada), sistema) ? 'oscuro' : 'claro';
      assert.deepEqual([dataset.tema, barra], [tema, `data-${tema}`]);
    }
  }
});

test('el arranque sigue al sistema si no se puede leer el ajuste', () => {
  const codigo = readFileSync(new URL('../arranque.js', import.meta.url), 'utf8');
  const dataset: Record<string, string> = {};
  const roto = { getItem: () => { throw new Error('bloqueado'); } };
  new Function('document', 'localStorage', 'matchMedia', codigo)({ documentElement: { dataset }, querySelector: () => null }, roto, () => ({ matches: true }));
  assert.equal(dataset.tema, 'oscuro');
});

test('la apariencia viaja en la copia, y una copia sin ella sigue sirviendo', () => {
  const datos = { recuerdos: [], lecturas: [], intentos: [], sesiones: [], repasos: [], actividad: [] };
  const con = [{ clave: CLAVE_APARIENCIA, valor: 'oscuro' }];
  assert.deepEqual(leerCopia(JSON.stringify(crearCopia({ ...datos, ajustes: con }))).ajustes, con);
  assert.deepEqual(leerCopia(JSON.stringify(crearCopia({ ...datos, ajustes: [] }))).ajustes, []);
});
