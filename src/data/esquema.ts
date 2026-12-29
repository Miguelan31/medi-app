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
  /** Tema completado: se leyó hasta el 100 %. No vuelve a `false`. */
  terminada: boolean;
  /** Apartados ya vistos. Falta en las lecturas y copias anteriores a este dato: ver `vistosAlAbrir`. */
  vistos?: string[];
  fecha: string;
}

/** Última respuesta a una pregunta de Práctica. Aparte de `Recuerdo`: no cuenta para completar lecciones. */
export interface Intento {
  /** `leccion/pregunta`, ver `idRecuerdo`. */
  id: string;
  leccion: string;
  pregunta: string;
  acertada: boolean;
  fecha: string;
}

/** Práctica en curso o recién terminada. Solo hay una. */
export interface Sesion {
  id: 'actual';
  /** Pregunta que se está viendo. Igual al total cuando ya se terminó. */
  posicion: number;
  preguntas: {
    leccion: string;
    pregunta: string;
    /** Ids de las opciones, en el orden en que se muestran. */
    opciones: string[];
    /** Opción comprobada. Sin ella, falta responder. */
    elegida?: string;
  }[];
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
  (bd) => {
    bd.createObjectStore('intentos', { keyPath: 'id' });
    bd.createObjectStore('sesiones', { keyPath: 'id' });
  },
];

export const VERSION = MIGRACIONES.length;
