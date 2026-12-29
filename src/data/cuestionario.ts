import type { Dia } from './dia.ts';
import { estadoDe } from './dominio.ts';
import type { Repaso } from './esquema.ts';
import type { FichaPublicada } from './ficha.ts';
import { idRepaso, retencion, type Pregunta } from './repaso.ts';

export interface Grupo { nombre: string; preguntas: Pregunta[] }

/** Todas las preguntas que existen de un tema: las de Práctica y las de memoria. */
const todasDe = ({ id: leccion, publicada, practica }: FichaPublicada): Pregunta[] => [
  ...(practica?.preguntas ?? []).map((pregunta) => ({ tipo: 'practica' as const, leccion, pregunta })),
  ...publicada.preguntas.map((pregunta) => ({ tipo: 'memoria' as const, leccion, pregunta })),
];

export const cuantasHay = (ficha: FichaPublicada): number => todasDe(ficha).length;

/**
 * Cuestionario a medida de un tema: primero lo fallado, después lo que ya toca, lo que no se ha visto y, si queda sitio, lo que
 * se sabe, empezando por lo más cercano a olvidarse. Solo trae los grupos que tienen algo.
 */
export function armarCuestionario(ficha: FichaPublicada, repasos: Repaso[], hoy: Dia, cantidad: number): Grupo[] {
  const filas = new Map(repasos.map((r) => [r.id, r]));
  const todas = todasDe(ficha).map((p) => ({ p, r: filas.get(idRepaso(p.tipo, p.leccion, p.pregunta)) }));
  const vistas = todas.flatMap(({ p, r }) => (r ? [{ p, estado: estadoDe(r, hoy), queda: retencion(r, hoy) }] : []))
    .sort((a, b) => a.queda - b.queda);
  const grupos: Grupo[] = [
    { nombre: 'Las que fallaste', preguntas: vistas.filter((v) => v.estado === 'fallada').map((v) => v.p) },
    { nombre: 'Las que toca repasar', preguntas: vistas.filter((v) => v.estado === 'toca').map((v) => v.p) },
    { nombre: 'Las que no has visto', preguntas: todas.filter((t) => !t.r).map((t) => t.p) },
    { nombre: 'Para mantener lo que sabes', preguntas: vistas.filter((v) => v.estado === 'bien' || v.estado === 'dominada').map((v) => v.p) },
  ];
  let quedan = cantidad;
  return grupos.map((g) => {
    const preguntas = g.preguntas.slice(0, quedan);
    quedan -= preguntas.length;
    return { ...g, preguntas };
  }).filter((g) => g.preguntas.length > 0);
}
