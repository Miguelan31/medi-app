import type { FichaLeccion } from './contenido.ts';
import type { Recuerdo } from './esquema.ts';

/** Identifica una pregunta en toda la app. */
export const idRecuerdo = (leccion: string, pregunta: string): string => `${leccion}/${pregunta}`;

/**
 * Parte recordada de un grupo de lecciones previstas, de 0 a 1.
 * Todas pesan igual: publicar pocas lecciones nunca infla el avance.
 * Es `undefined` si ninguna se puede estudiar todavía.
 */
export function calcularAvance(lecciones: FichaLeccion[], recuerdos: Recuerdo[]): number | undefined {
  if (!lecciones.some((l) => l.publicada)) return undefined;
  const recordadas = new Set(recuerdos.filter((r) => r.recordada).map((r) => r.id));
  const suma = lecciones.reduce((total, { id, publicada }) => {
    if (!publicada?.preguntas.length) return total;
    const sabidas = publicada.preguntas.filter((p) => recordadas.has(idRecuerdo(id, p))).length;
    return total + sabidas / publicada.preguntas.length;
  }, 0);
  return suma / lecciones.length;
}

/** Nunca redondea a 0 % algo recordado ni a 100 % algo incompleto. */
export function textoAvance(avance: number | undefined): string {
  if (avance === undefined) return 'en preparación';
  if (avance > 0 && avance < 0.01) return 'menos de 1\u00a0%';
  return `${avance < 1 ? Math.min(99, Math.round(avance * 100)) : 100}\u00a0%`;
}
