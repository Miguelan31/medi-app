export type Punto = [x: number, y: number];

/** Pendientes de Fritsch-Carlson: la curva pasa por los puntos sin inventar picos entre ellos. */
function pendientes(p: Punto[]): number[] {
  const tramo = p.slice(1).map(([x, y], i) => (y - (p[i]?.[1] ?? y)) / (x - (p[i]?.[0] ?? 0)));
  const m = p.map((_, i) => {
    const antes = tramo[i - 1];
    const despues = tramo[i];
    if (antes === undefined || despues === undefined) return antes ?? despues ?? 0;
    return antes * despues <= 0 ? 0 : (2 * antes * despues) / (antes + despues);
  });
  return m;
}

/** Trazado SVG suave. */
export function trazar(p: Punto[]): string {
  const m = pendientes(p);
  return p.map(([x, y], i) => {
    const [xa, ya] = p[i - 1] ?? [x, y];
    if (i === 0) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
    const tercio = (x - xa) / 3;
    return `C${[xa + tercio, ya + tercio * (m[i - 1] ?? 0), x - tercio, y - tercio * (m[i] ?? 0), x, y].map((n) => n.toFixed(1)).join(' ')}`;
  }).join('');
}

/** Altura de la curva en `x`, con la misma interpolación. `undefined` fuera de sus extremos. */
export function altura(p: Punto[], x: number): number | undefined {
  const i = p.findIndex(([px]) => px >= x);
  const b = p[i];
  if (!b || x < (p[0]?.[0] ?? 0)) return undefined;
  const a = p[i - 1];
  if (!a) return b[1];
  const m = pendientes(p);
  const h = b[0] - a[0];
  const t = (x - a[0]) / h;
  return (2 * t ** 3 - 3 * t ** 2 + 1) * a[1] + (t ** 3 - 2 * t ** 2 + t) * h * (m[i - 1] ?? 0) +
    (3 * t ** 2 - 2 * t ** 3) * b[1] + (t ** 3 - t ** 2) * h * (m[i] ?? 0);
}
