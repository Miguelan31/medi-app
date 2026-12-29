import type { NivelId } from './materias.ts';
import type { ModuloId } from './modulos.ts';

/** Datos de una lección que ya se puede abrir. */
export interface Publicada {
  minutos: number;
  /** Cuántas partes tiene, para decir por dónde se va. */
  partes: number;
  /** Ids de sus preguntas. */
  preguntas: string[];
  archivo: string;
  /** Última revisión de sus fuentes, AAAA-MM-DD. */
  revisado: string;
  /** Solo en modo local: la app publicada nunca recibe borradores. */
  borrador: boolean;
}

/** Lección prevista en el temario, esté o no publicada. */
export interface FichaLeccion {
  id: string;
  titulo: string;
  nivel: NivelId;
  modulo: ModuloId;
  orden: number;
  publicada?: Publicada;
  /** Banco de Práctica. Solo si está aprobado, o en modo local. */
  practica?: {
    preguntas: string[];
    /** Posición en `preguntas` de las que tienen alguna versión de ese tipo. */
    casos: number[];
    conceptos: number[];
    archivo: string;
    borrador: boolean;
  };
}
export type FichaPublicada = FichaLeccion & { publicada: Publicada };

export type FichaConPractica = FichaPublicada & { practica: NonNullable<FichaLeccion['practica']> };

export const estaPublicada = (l: FichaLeccion): l is FichaPublicada => l.publicada !== undefined;
export const tienePractica = (l: FichaLeccion): l is FichaConPractica => estaPublicada(l) && l.practica !== undefined;
