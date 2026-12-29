import type { Lectura, Recuerdo } from './esquema.ts';
import type { FichaLeccion } from './ficha.ts';

/** Identifica una pregunta en toda la app. */
export const idRecuerdo = (leccion: string, pregunta: string): string => `${leccion}/${pregunta}`;

/** Una parte de un total: lecciones completadas o preguntas recordadas. */
export interface Cuenta {
  hechas: number;
  total: number;
}

/** Porcentaje leído que muestra la barra: `avanzado` de los `recorrido` píxeles que hay hasta el final del texto. */
export const porcentaje = (avanzado: number, recorrido: number): number =>
  Math.round(100 * Math.min(1, Math.max(0, avanzado / Math.max(1, recorrido))));

/**
 * Un tema se completa cuando ya se vieron todos sus apartados, sin contar fuentes ni preguntas. El último termina donde la
 * barra marca 100 %. Abierto como consulta desde Práctica no cuenta.
 */
export const seCompleta = (faltan: number, consulta: boolean): boolean => faltan === 0 && !consulta;

export const estaCompletado = (lecturas: Lectura[], leccion: string): boolean =>
  lecturas.some((l) => l.leccion === leccion && l.terminada);

/** Temas completados. `terminada` queda guardado y no se quita nunca: responder o fallar preguntas no lo cambia. */
export function leccionesCompletadas(temario: FichaLeccion[], lecturas: Lectura[]): Set<string> {
  return new Set(temario.filter((l) => estaCompletado(lecturas, l.id)).map((l) => l.id));
}

/** Ajuste que indica que ya se conservó lo completado con la regla anterior. */
export const CLAVE_REGLA = 'completado-al-leer';

/**
 * Antes un tema se completaba al responder todas sus preguntas. Devuelve las lecturas que faltan por marcar para que
 * ninguno lo pierda. Se hace una sola vez, también con una copia antigua.
 */
export function conservarCompletados(temario: FichaLeccion[], lecturas: Lectura[], recuerdos: Recuerdo[]): Lectura[] {
  const fechas = new Map(recuerdos.map((r) => [r.id, r.fecha]));
  return temario.flatMap(({ id, publicada }) => {
    const previa = lecturas.find((l) => l.leccion === id);
    const respuestas = publicada?.preguntas.map((p) => fechas.get(idRecuerdo(id, p))) ?? [];
    if (previa?.terminada || !respuestas.length || !respuestas.every((f) => f !== undefined)) return [];
    return [{ seccion: 'preguntas', dentro: 0, fecha: respuestas.toSorted().at(-1) ?? '', ...previa, leccion: id, terminada: true }];
  });
}

/** Parte dorada del dibujo, de 0 a 1. */
export const parte = ({ hechas, total }: Cuenta): number => (total ? hechas / total : 0);

export const textoLecciones = ({ hechas, total }: Cuenta): string =>
  `${hechas} de ${total} ${total === 1 ? 'lección' : 'lecciones'}`;
