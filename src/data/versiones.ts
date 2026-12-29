import type { PreguntaPractica } from './practica.ts';

/** Nombre de la versión original de una pregunta. */
export const ORIGINAL = 'original';

/** Qué versiones sirven, según lo que se pidió practicar. */
export type Clase = 'caso' | 'concepto';

/** Una pregunta con una de sus formas: mismo `id`, para que el avance sea de la idea y no del enunciado. */
export interface Versionada { version: string; pregunta: PreguntaPractica }

/** La original y sus variaciones, listas para mostrarse. */
export function versionesDe(p: PreguntaPractica): Versionada[] {
  const { variantes = [], ...original } = p;
  const { grafica: _, ...sinGrafica } = original;
  return [
    { version: ORIGINAL, pregunta: original },
    ...variantes.map(({ id, ...v }) => ({ version: id, pregunta: { ...sinGrafica, ...v } })),
  ];
}

export const esDeClase = (p: Pick<PreguntaPractica, 'tipo'>, clase: Clase | undefined): boolean =>
  !clase || (p.tipo === 'caso') === (clase === 'caso');

/** La que se guardó. Si ya no existe, `undefined`. */
export const buscarVersion = (p: PreguntaPractica, version = ORIGINAL): PreguntaPractica | undefined =>
  versionesDe(p).find((v) => v.version === version)?.pregunta;

/** La que toca ahora: al azar entre las que no se han visto; vistas todas, la que se vio hace más tiempo. Nunca la última si hay otra. */
export function elegirVersion(p: PreguntaPractica, vistas: readonly string[] = [], clase?: Clase, azar: () => number = Math.random): Versionada {
  const todas = versionesDe(p);
  const suyas = todas.filter((v) => esDeClase(v.pregunta, clase));
  const sirven = suyas.length ? suyas : todas;
  const nuevas = sirven.filter((v) => !vistas.includes(v.version));
  const elegida = nuevas.length ? nuevas[Math.floor(azar() * nuevas.length)] : sirven.toSorted((a, b) => vistas.indexOf(a.version) - vistas.indexOf(b.version))[0];
  return elegida ?? { version: ORIGINAL, pregunta: p };
}

/** Pasa la versión al final: queda como la más reciente. */
export const anotarVersion = (vistas: readonly string[] = [], version = ORIGINAL): string[] => [...vistas.filter((v) => v !== version), version];
