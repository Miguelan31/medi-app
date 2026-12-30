import { readdirSync } from 'node:fs';
import type { GraficaExplorar } from '../src/data/explorar.ts';
import type { Grafica } from '../src/data/grafica.ts';

/** Dibujos que comparten todas las lecciones, por nombre. */
export const OBJETOS = new Set(readdirSync(new URL('../src/ui/lectura/graficas/objetos', import.meta.url)).map((n) => n.replace(/\.webp$/, '')));

/** Dibujo propio de la lección que usa una gráfica, si lleva. */
export function imagenDe(g: Grafica): string | undefined {
  if (g.tipo === 'etapas' || g.tipo === 'alternar' || g.tipo === 'escala') return g.imagen;
  return g.tipo === 'reto' && g.reto.forma === 'elegir' ? g.reto.imagen : undefined;
}

/** Dibujos compartidos que usa una gráfica. */
export function objetosDe(g: GraficaExplorar): string[] {
  switch (g.tipo) {
    case 'etapas': return g.etapas.flatMap((e) => e.objeto ?? []);
    case 'reparto': return g.partes.map((x) => x.objeto);
    case 'decidir': return g.muestras.map((m) => m.objeto);
    case 'proporcion': return g.metodos.map((m) => m.objeto);
    case 'plazos': return [...g.opciones, ...(g.ademas ?? [])].map((o) => o.objeto);
    case 'reto': return (g.reto.forma === 'clasificar' ? g.reto.cartas : g.reto.opciones).flatMap((c) => c.objeto ?? []);
    default: return [];
  }
}

/** Cambia el nombre de cada dibujo propio por su ruta en la app. */
export const conRutas = (graficas: Record<string, Grafica>, ruta: (id: string) => string): Record<string, Grafica> =>
  Object.fromEntries(Object.entries(graficas).map(([id, g]) => {
    if ('imagen' in g && g.imagen) return [id, { ...g, imagen: ruta(g.imagen) }];
    if (g.tipo === 'reto' && g.reto.forma === 'elegir') return [id, { ...g, reto: { ...g.reto, imagen: ruta(g.reto.imagen) } }];
    return [id, g];
  }));
