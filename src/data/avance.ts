import type { Lectura, Recuerdo } from './esquema.ts';
import type { FichaLeccion } from './ficha.ts';

/** Identifica una pregunta en toda la app. */
export const idRecuerdo = (leccion: string, pregunta: string): string => `${leccion}/${pregunta}`;

/** Una parte de un total: lecciones completadas o preguntas recordadas. */
export interface Cuenta {
  hechas: number;
  total: number;
}

/**
 * Lecciones completadas: se abrieron y se respondieron todas sus preguntas, aunque alguna se fallara.
 * `terminada` queda guardado, así que fallar después o añadir preguntas no quita una lección completada.
 */
export function leccionesCompletadas(temario: FichaLeccion[], lecturas: Lectura[], recuerdos: Recuerdo[]): Set<string> {
  const terminadas = new Set(lecturas.filter((l) => l.terminada).map((l) => l.leccion));
  const respondidas = new Set(recuerdos.map((r) => r.id));
  return new Set(temario.filter(({ id, publicada }) =>
    terminadas.has(id) ||
    (publicada && publicada.preguntas.length > 0 && publicada.preguntas.every((p) => respondidas.has(idRecuerdo(id, p)))),
  ).map((l) => l.id));
}

/** Parte dorada del dibujo, de 0 a 1. */
export const parte = ({ hechas, total }: Cuenta): number => (total ? hechas / total : 0);

export const textoLecciones = ({ hechas, total }: Cuenta): string =>
  `${hechas} de ${total} ${total === 1 ? 'lección' : 'lecciones'}`;
