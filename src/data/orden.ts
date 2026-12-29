import { estaPublicada, type FichaLeccion, type FichaPublicada } from './ficha.ts';
import { MODULOS, type ModuloId } from './modulos.ts';

/** Las lecciones agrupadas por módulo, en el orden recomendado. Omite los módulos sin lecciones. */
export const porModulo = (lecciones: FichaLeccion[]): { modulo: ModuloId; lecciones: FichaLeccion[] }[] =>
  MODULOS.map(({ id }) => ({ modulo: id, lecciones: lecciones.filter((l) => l.modulo === id) })).filter((m) => m.lecciones.length > 0);

/** La lección publicada que sigue a esta en el orden recomendado: el del temario, nivel por nivel. */
export const siguienteDe = (temario: FichaLeccion[], id: string): FichaPublicada | undefined =>
  temario.slice(temario.findIndex((l) => l.id === id) + 1).find(estaPublicada);

/** Módulo que conviene abrir: el de la primera lección por completar o, si no queda ninguna, el primero con algo publicado. */
export function moduloAbierto(lecciones: FichaLeccion[], completada: (l: FichaLeccion) => boolean): ModuloId | undefined {
  const publicadas = lecciones.filter(estaPublicada);
  return (publicadas.find((l) => !completada(l)) ?? publicadas[0])?.modulo;
}
