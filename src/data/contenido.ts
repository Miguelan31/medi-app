import { lecciones } from 'virtual:indice-lecciones';
import type { MateriaId, NivelId } from './materias.ts';

/** Ficha de una lección verificada. El texto completo no viaja en el índice. */
export interface FichaLeccion {
  id: string;
  titulo: string;
  materia: MateriaId;
  nivel: NivelId;
  orden: number;
  minutos: number;
  preguntas: number;
}

export { lecciones };

export const leccionesDe = (materia: MateriaId, nivel?: NivelId): FichaLeccion[] =>
  lecciones.filter((l) => l.materia === materia && (!nivel || l.nivel === nivel));
