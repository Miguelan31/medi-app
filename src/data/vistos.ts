import type { Lectura } from './esquema.ts';

/** Dónde queda un apartado respecto a la parte alta de la pantalla, en píxeles. */
export interface Medida { id: string; inicio: number; fin: number }

/** Apartados cuyo final aún está más abajo de la pantalla. Un píxel de margen por el redondeo. */
export const porDebajo = (medidas: Medida[], alto: number): Set<string> =>
  new Set(medidas.filter((m) => m.fin > alto + 1).map((m) => m.id));

/**
 * Apartados que acaban de verse: su final entró por abajo al desplazarse, o caben enteros en la pantalla.
 * `debajo` son los que tenían su final más abajo en la medida anterior. Tras un salto va vacío: lo que quedó en medio no cuenta.
 */
export const recienVistos = (medidas: Medida[], alto: number, debajo: ReadonlySet<string>): string[] =>
  medidas.filter((m) => m.fin <= alto + 1 && (debajo.has(m.id) || m.inicio >= 0)).map((m) => m.id);

/** Lo visto en otras sesiones. Las lecturas antiguas no lo guardaban: cuentan los apartados anteriores a su punto. */
export function vistosAlAbrir(apartados: string[], lectura: Lectura | undefined): string[] {
  if (!lectura) return [];
  if (lectura.vistos) return apartados.filter((id) => lectura.vistos?.includes(id));
  // Quedarse en las fuentes o las preguntas, que van después, es haber pasado por todo el texto.
  if (['fuentes', 'preguntas'].includes(lectura.seccion)) return apartados;
  return apartados.slice(0, Math.max(0, apartados.indexOf(lectura.seccion)));
}

export const faltanPorVer = (apartados: string[], vistos: ReadonlySet<string>): string[] => apartados.filter((id) => !vistos.has(id));

/** Con apartados sin ver, la barra no pasa de 99 %. */
export const enBarra = (leido: number, faltan: number): number => (faltan > 0 ? Math.min(99, leido) : leido);
