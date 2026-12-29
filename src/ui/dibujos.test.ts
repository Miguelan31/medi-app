import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DIBUJO, ENCUADRE, ESENCIALES, type Trazo } from './dibujos.ts';

type Punto = [x: number, y: number];

/** Puntos por los que pasa un trazo. Entiende las órdenes que usa el dibujo: M, L, H, V, C y sus formas relativas, y `a`. */
function recorrer(d: string): Punto[] {
  const puntos: Punto[] = [];
  let [x, y]: Punto = [0, 0];
  for (const [, orden = '', resto = ''] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const n = (resto.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    const relativo = orden === orden.toLowerCase();
    const paso = { M: 2, L: 2, C: 6, A: 7, H: 1, V: 1, Z: 0 }[orden.toUpperCase()];
    assert.notEqual(paso, undefined, `orden desconocida: ${orden}`);
    for (let i = 0; paso && i + paso <= n.length; i += paso) {
      const v = n.slice(i, i + paso);
      const [ox, oy] = relativo ? [x, y] : [0, 0];
      const fin: Punto = orden === 'V' || orden === 'v' ? [x, oy + v[0]!] : orden === 'H' || orden === 'h' ? [ox + v[0]!, y] : [ox + v.at(-2)!, oy + v.at(-1)!];
      if (paso === 6) {
        for (let t = 0; t <= 1; t += 0.01) {
          const mezcla = (a: number, b: number, c: number, e: number): number =>
            (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * e;
          puntos.push([mezcla(x, ox + v[0]!, ox + v[2]!, fin[0]), mezcla(y, oy + v[1]!, oy + v[3]!, fin[1])]);
        }
      }
      // Los arcos del dibujo son medias elipses horizontales: suben o bajan su radio vertical.
      if (paso === 7) puntos.push([(x + fin[0]) / 2, y - v[1]!], [(x + fin[0]) / 2, y + v[1]!]);
      [x, y] = fin;
      puntos.push(fin);
    }
  }
  return puntos;
}

const centro = (trazos: Trazo[], eje: 0 | 1): number => {
  const valores = trazos.flatMap(([d]) => recorrer(d)).map((p) => p[eje]);
  return (Math.min(...valores) + Math.max(...valores)) / 2;
};

/** Ver docs/errores.md: se centraba el lienzo, no lo dibujado en él. */
test('el encuadre centra los trazos, no solo el lienzo', () => {
  const [x = 0, y = 0, ancho = 0, alto = 0] = ENCUADRE.split(' ').map(Number);
  for (const trazos of [DIBUJO, DIBUJO.filter((_, i) => ESENCIALES.includes(i))]) {
    assert.ok(Math.abs(centro(trazos, 0) - (x + ancho / 2)) < 0.1, `centro horizontal: ${centro(trazos, 0)}`);
    assert.ok(Math.abs(centro(trazos, 1) - (y + alto / 2)) < 0.1, `centro vertical: ${centro(trazos, 1)}`);
  }
});
