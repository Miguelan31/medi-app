import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

/**
 * Todo el CSS viaja junto: si dos piezas usan el mismo nombre, una hereda el aspecto y las animaciones de la otra (docs/errores.md).
 * `src/styles` no cuenta: ahí se ajustan a propósito clases de los demás.
 */
test('ninguna clase ni animación se define en dos archivos', () => {
  const duenos = new Map<string, Set<string>>();
  for (const archivo of globSync('src/{ui,features}/**/*.css')) {
    const css = readFileSync(archivo, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const nombres = [
      ...[...css.matchAll(/([^{}]+)\{/g)].flatMap(([, s = '']) => s.replace(/\([^)]*\)/g, '').split(',')).flatMap((s) => /^\s*(\.[a-z0-9-]+)\s*$/.exec(s)?.[1] ?? []),
      ...[...css.matchAll(/@keyframes\s+([a-z-]+)/g)].map(([, n]) => `@${n}`),
    ];
    for (const n of nombres) duenos.set(n, (duenos.get(n) ?? new Set()).add(archivo));
  }
  assert.deepEqual([...duenos].filter(([, en]) => en.size > 1).map(([n, en]) => `${n}: ${[...en].join(' y ')}`), []);
});
