/** Una pregunta que ya se practicó al menos una vez. */
export interface Recuerdo {
  /** `leccion/pregunta`, ver `idRecuerdo`. */
  id: string;
  leccion: string;
  /** Siempre `MATERIA.id`. Se conserva para que sirvan los datos y las copias de versiones anteriores. */
  materia: string;
  recordada: boolean;
  /** Fecha ISO del último repaso. */
  fecha: string;
}

/** Punto de lectura de una lección empezada. */
export interface Lectura {
  leccion: string;
  /** Apartado que se estaba leyendo y qué parte de él ya había pasado, de 0 a 1. */
  seccion: string;
  dentro: number;
  /** Se respondieron todas sus preguntas al menos una vez. */
  terminada: boolean;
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
  (bd) => {
    bd.createObjectStore('lecturas', { keyPath: 'leccion' });
  },
];

export const VERSION = MIGRACIONES.length;
