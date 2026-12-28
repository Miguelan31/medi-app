import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

/** Sin comentarios, para que uno no cuente como regla. */
const css = readFileSync(new URL('../src/styles/transiciones.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const reglas = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector = '', cuerpo = '']) => ({ selector: selector.trim(), cuerpo }));
const CAPA = /::view-transition-(old|new|group)\(/;

/** Ver docs/errores.md: sin `both`, lo que ya se había ido reaparece durante un cuadro. */
test('las capas de la transición conservan su último cuadro', () => {
  for (const capa of ['old', 'new']) {
    const general = reglas.filter((r) => r.selector.split(',').some((s) => s.trim() === `::view-transition-${capa}(*)`));
    assert.ok(general.some((r) => /animation-fill-mode:\s*both\s*(;|$)/.test(r.cuerpo.trim())), `::view-transition-${capa}(*) necesita animation-fill-mode: both`);
  }
});

test('ninguna regla de las capas vuelve a quitar ese último cuadro', () => {
  for (const { selector, cuerpo } of reglas.filter((r) => CAPA.test(r.selector))) {
    for (const [, valor = ''] of cuerpo.matchAll(/animation-fill-mode:\s*([^;]+)/g)) assert.equal(valor.trim(), 'both', selector);
    // La forma abreviada `animation` borra el valor heredado: o no hay animación, o lleva `both`.
    for (const [, valor = ''] of cuerpo.matchAll(/animation:\s*([^;]+)/g)) assert.match(valor.trim(), /^none$|\bboth\b/, selector);
  }
});
