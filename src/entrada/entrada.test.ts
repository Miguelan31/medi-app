import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { entrada, leerColores } from '../../scripts/colores.ts';

const codigo = readFileSync(new URL('entrada.js', import.meta.url), 'utf8');
const MINUTO = 60_000;

/** Ejecuta la entrada con un documento de mentira y cuenta cuántas veces vuelve a salir. */
function abrir({ dialogo = false } = {}) {
  const pagina = { hora: MINUTO, puestas: 0, hidden: false, puesta: true, alCambiar: () => undefined as void };
  const clases = { add() {}, remove() {} };
  const pieza = { outerHTML: '', className: '', isConnected: true, addEventListener() {}, animate: () => ({}), remove: () => void (pagina.puesta = false) };
  const documento = {
    get hidden() { return pagina.hidden; },
    documentElement: { classList: clases, dataset: { tema: 'claro' } },
    querySelector: (s: string) => (s === 'dialog[open]' && dialogo ? {} : null),
    getElementById: (id: string) => (id === 'app' ? { insertAdjacentHTML: () => { pagina.puestas++; pagina.puesta = true; } } : pagina.puesta ? pieza : null),
    addEventListener: (_: string, hacer: () => void) => void (pagina.alCambiar = hacer),
  };
  const relojes: (() => void)[] = [];
  const ventana: { appLista?: () => void } = {};
  runInNewContext(codigo, {
    document: documento, window: ventana, CSS: {}, matchMedia: () => ({ matches: false }), performance: { now: () => 0 }, Date: { now: () => pagina.hora },
    requestAnimationFrame() {}, addEventListener() {}, removeEventListener() {}, setTimeout: (hacer: () => void) => relojes.push(hacer),
  });
  ventana.appLista?.();
  relojes.forEach((hacer) => hacer());
  return {
    pagina,
    salirPor(minutos: number) {
      pagina.hidden = true;
      pagina.alCambiar();
      pagina.hora += minutos * MINUTO;
      pagina.hidden = false;
      pagina.alCambiar();
      return pagina.puestas;
    },
  };
}

test('al volver, la entrada sale desde los 30 minutos fuera', () => {
  assert.equal(abrir().salirPor(29), 0);
  assert.equal(abrir().salirPor(30), 1);
});

test('dos ausencias cortas no suman una larga', () => {
  const app = abrir();
  app.salirPor(20);
  assert.equal(app.salirPor(20), 0);
});

test('con una ventana abierta no sale', () => assert.equal(abrir({ dialogo: true }).salirPor(60), 0));

test('si la app falla, el respaldo la quita sola', () => assert.equal(abrir().pagina.puesta, false));

test('sus colores salen de tokens.css y no queda nada por reemplazar', () => {
  const html = entrada(leerColores());
  assert.doesNotMatch(html.replace('%NOMBRE_APP%', ''), /%\w+%/);
  assert.equal(html.match(/<\/script>/g)?.length, 1);
});
