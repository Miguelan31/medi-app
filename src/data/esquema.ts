import type { MateriaId } from './materias.ts';

/** Una pregunta que ya se practicó al menos una vez. */
export interface Recuerdo {
  id: string;
  leccion: string;
  materia: MateriaId;
  recordada: boolean;
  /** Fecha ISO del último repaso. */
  fecha: string;
}

export interface Ajuste {
  clave: string;
  valor: string;
}

/**
 * Migraciones de la base, en orden. La versión de la base es la cantidad de
 * migraciones: para cambiarla, añade una al final y nunca edites las publicadas.
 */
export const MIGRACIONES: ReadonlyArray<(bd: IDBDatabase, tx: IDBTransaction) => void> = [
  (bd) => {
    bd.createObjectStore('recuerdos', { keyPath: 'id' }).createIndex('materia', 'materia');
    bd.createObjectStore('ajustes', { keyPath: 'clave' });
  },
];

export const VERSION = MIGRACIONES.length;
