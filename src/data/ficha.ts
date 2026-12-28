import type { MateriaId, NivelId } from './materias.ts';

/** Datos de una lección que ya se puede abrir. */
export interface Publicada {
  minutos: number;
  /** Ids de sus preguntas. */
  preguntas: string[];
  archivo: string;
  /** Solo en modo local: la app publicada nunca recibe borradores. */
  borrador: boolean;
}

/** Lección prevista en el temario, esté o no publicada. */
export interface FichaLeccion {
  id: string;
  titulo: string;
  materia: MateriaId;
  nivel: NivelId;
  orden: number;
  publicada?: Publicada;
}
export type FichaPublicada = FichaLeccion & { publicada: Publicada };

export const estaPublicada = (l: FichaLeccion): l is FichaPublicada => l.publicada !== undefined;
