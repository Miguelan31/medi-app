import { reconstruir } from './actividad.ts';
import { convertir } from './repaso.ts';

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
  /** Día en que se completó. En lo completado antes de guardarlo, el de la última lectura. */
  completada?: string;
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
  /** Versiones ya vistas de la pregunta, la más reciente al final. Falta en los intentos anteriores a las variaciones. */
  versiones?: string[];
  fecha: string;
}

/** Próximo repaso de una pregunta ya respondida. Los días son de estudio: ver `src/data/dia.ts`. */
export interface Repaso {
  /** `tipo/leccion/pregunta`, ver `idRepaso`. */
  id: string;
  tipo: 'memoria' | 'practica';
  leccion: string;
  pregunta: string;
  /** Día en que le toca. */
  vence: string;
  /** Día del último repaso que contó. */
  ultimo: string;
  /** Ese día ya le tocaba: cuenta para el tope diario. */
  tocaba: boolean;
  /** Última nota: 1 Otra vez, 2 Difícil, 3 Bien, 4 Fácil. */
  nota: 1 | 2 | 3 | 4;
  /** Memoria según FSRS: días que aguanta y dificultad, de 1 a 10. */
  estabilidad: number;
  dificultad: number;
  veces: number;
  fallos: number;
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
    /** Versión que se muestra. Sin ella, la original. */
    version?: string;
    /** Opción comprobada. Sin ella, falta responder. */
    elegida?: string;
  }[];
  fecha: string;
}

/** Lo hecho en un día de estudio. Se cuenta desde la versión 5; lo anterior se reconstruye con lo que se guardaba. */
export interface Actividad {
  dia: string;
  /** Preguntas respondidas, de memoria o de Práctica. */
  preguntas: number;
  aciertos: number;
  /** Partes de temas leídas por primera vez. */
  partes: number;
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
  (bd, tx) => {
    const repasos = bd.createObjectStore('repasos', { keyPath: 'id' });
    const recuerdos: IDBRequest<Recuerdo[]> = tx.objectStore('recuerdos').getAll();
    const intentos: IDBRequest<Intento[]> = tx.objectStore('intentos').getAll();
    // Todo ocurre en la transacción de la actualización: si algo falla, la base queda como estaba.
    intentos.onsuccess = () => {
      for (const fila of convertir(recuerdos.result, intentos.result)) repasos.put(fila);
    };
  },
  (bd, tx) => {
    const actividad = bd.createObjectStore('actividad', { keyPath: 'dia' });
    const recuerdos: IDBRequest<Recuerdo[]> = tx.objectStore('recuerdos').getAll();
    const intentos: IDBRequest<Intento[]> = tx.objectStore('intentos').getAll();
    const lecturas: IDBRequest<Lectura[]> = tx.objectStore('lecturas').getAll();
    lecturas.onsuccess = () => {
      const previo = reconstruir(recuerdos.result, intentos.result, lecturas.result);
      for (const fila of previo.actividad) actividad.put(fila);
      for (const fila of previo.lecturas) tx.objectStore('lecturas').put(fila);
    };
  },
];

export const VERSION = MIGRACIONES.length;
