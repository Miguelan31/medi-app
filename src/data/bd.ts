import { reconstruir, sumar } from './actividad.ts';
import { MIGRACIONES, VERSION, type Actividad, type Ajuste, type Intento, type Lectura, type Recuerdo, type Repaso, type Sesion } from './esquema.ts';
import type { Dia } from './dia.ts';
import { convertir } from './repaso.ts';

/** Única puerta a IndexedDB: ningún otro archivo debe usarla directamente. */
const NOMBRE_BD = 'medi-app';

interface Almacenes {
  recuerdos: Recuerdo;
  ajustes: Ajuste;
  lecturas: Lectura;
  intentos: Intento;
  sesiones: Sesion;
  repasos: Repaso;
  actividad: Actividad;
}
const ALMACENES = ['recuerdos', 'ajustes', 'lecturas', 'intentos', 'sesiones', 'repasos', 'actividad'] as const;
export interface Datos {
  recuerdos: Recuerdo[];
  ajustes: Ajuste[];
  lecturas: Lectura[];
  intentos: Intento[];
  sesiones: Sesion[];
  repasos: Repaso[];
  actividad: Actividad[];
}

let conexion: Promise<IDBDatabase> | undefined;

/** Sin `version` abre la base que ya existe, tal como esté. */
function conectar(version?: number): Promise<IDBDatabase> {
  return new Promise<IDBDatabase>((resolver, rechazar) => {
    const peticion = indexedDB.open(NOMBRE_BD, version);
    peticion.onupgradeneeded = ({ oldVersion }) => {
      const tx = peticion.transaction;
      if (!tx) return;
      // Sin base anterior no hay nada que abrir: crearla vacía impediría migrarla después.
      if (version === undefined) tx.abort();
      else for (const migrar of MIGRACIONES.slice(oldVersion)) migrar(peticion.result, tx);
    };
    peticion.onsuccess = () => {
      const bd = peticion.result;
      // Si otra pestaña necesita migrar, esta suelta la base para no bloquearla.
      bd.onversionchange = () => {
        bd.close();
        conexion = undefined;
      };
      bd.onclose = () => (conexion = undefined);
      resolver(bd);
    };
    peticion.onerror = () => rechazar(peticion.error);
  });
}

/** Si la migración falla, los datos quedan como estaban y se sigue con ellos. Se intenta otra vez al volver a abrir la app. */
function abrir(): Promise<IDBDatabase> {
  conexion ??= conectar(VERSION)
    .catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'VersionError') throw error;
      return conectar();
    })
    .catch((error: unknown) => {
      conexion = undefined;
      throw error;
    });
  return conexion;
}

/** Los almacenes que tiene la base. Solo falta alguno si la última migración falló. */
const presentes = (bd: IDBDatabase, almacenes: readonly (keyof Almacenes)[] = ALMACENES): (keyof Almacenes)[] =>
  almacenes.filter((a) => bd.objectStoreNames.contains(a));

const resultado = <T>(peticion: IDBRequest<T>): Promise<T> =>
  new Promise((resolver, rechazar) => {
    peticion.onsuccess = () => resolver(peticion.result);
    peticion.onerror = () => rechazar(peticion.error);
  });

const terminar = (tx: IDBTransaction): Promise<void> =>
  new Promise((resolver, rechazar) => {
    tx.oncomplete = () => resolver();
    tx.onabort = () => rechazar(tx.error);
  });

export async function leer<A extends keyof Almacenes>(almacen: A, clave: string): Promise<Almacenes[A] | undefined> {
  const tx = (await abrir()).transaction(almacen);
  return resultado<Almacenes[A] | undefined>(tx.objectStore(almacen).get(clave));
}

export async function guardar<A extends keyof Almacenes>(almacen: A, fila: Almacenes[A]): Promise<void> {
  const tx = (await abrir()).transaction(almacen, 'readwrite');
  tx.objectStore(almacen).put(fila);
  await terminar(tx);
}

/**
 * Guarda una respuesta, su próximo repaso, lo hecho en el día y, si se responde en Práctica, el punto en que queda: todo o nada.
 * El repaso se calcula dentro de la transacción con lo que haya en la base: otra pestaña pudo responderla antes.
 */
export async function guardarRespuesta(
  respuesta: { recuerdo: Recuerdo } | { intento: Intento }, idRepaso: string, dia: Dia,
  calcular: (previo: Repaso | undefined) => Repaso, sesion?: Sesion,
): Promise<Repaso> {
  const bd = await abrir();
  const tx = bd.transaction(presentes(bd, ['recuerdos', 'intentos', 'sesiones', 'repasos', 'actividad']), 'readwrite');
  if ('recuerdo' in respuesta) tx.objectStore('recuerdos').put(respuesta.recuerdo);
  else tx.objectStore('intentos').put(respuesta.intento);
  if (sesion) tx.objectStore('sesiones').put(sesion);
  const bien = 'recuerdo' in respuesta ? respuesta.recuerdo.recordada : respuesta.intento.acertada;
  if (presentes(bd).includes('actividad')) contar(tx.objectStore('actividad'), dia, { preguntas: 1, aciertos: bien ? 1 : 0 });
  if (!presentes(bd).includes('repasos')) return terminar(tx).then(() => calcular(undefined));
  const repasos: IDBObjectStore = tx.objectStore('repasos');
  let nuevo: Repaso | undefined;
  const previo: IDBRequest<Repaso | undefined> = repasos.get(idRepaso);
  previo.onsuccess = () => void repasos.put((nuevo = calcular(previo.result)));
  await terminar(tx);
  if (!nuevo) throw new Error('No se guardó el repaso');
  return nuevo;
}

function contar(filas: IDBObjectStore, dia: Dia, mas: Parameters<typeof sumar>[2]): void {
  const previa: IDBRequest<Actividad | undefined> = filas.get(dia);
  previa.onsuccess = () => void filas.put(sumar(previa.result, dia, mas));
}

/** Cuenta partes leídas en un día. */
export async function contarPartes(dia: Dia, partes: number): Promise<void> {
  const bd = await abrir();
  if (!presentes(bd).includes('actividad')) return;
  const tx = bd.transaction('actividad', 'readwrite');
  contar(tx.objectStore('actividad'), dia, { partes });
  await terminar(tx);
}

/** Cambia una fila según lo que haya en la base en ese momento: otra pestaña pudo escribirla antes. */
export async function actualizar<A extends keyof Almacenes>(almacen: A, clave: string, calcular: (previa: Almacenes[A] | undefined) => Almacenes[A]): Promise<void> {
  const tx = (await abrir()).transaction(almacen, 'readwrite');
  const filas: IDBObjectStore = tx.objectStore(almacen);
  const previa: IDBRequest<Almacenes[A] | undefined> = filas.get(clave);
  previa.onsuccess = () => void filas.put(calcular(previa.result));
  await terminar(tx);
}

export async function borrar(almacen: keyof Almacenes, clave: string): Promise<void> {
  const tx = (await abrir()).transaction(almacen, 'readwrite');
  tx.objectStore(almacen).delete(clave);
  await terminar(tx);
}

export async function leerTodo(): Promise<Datos> {
  const bd = await abrir();
  const tx = bd.transaction(presentes(bd));
  const conRepasos = presentes(bd).includes('repasos');
  const conActividad = presentes(bd).includes('actividad');
  const [recuerdos, ajustes, lecturas, intentos, sesiones, repasos, actividad] = await Promise.all([
    resultado<Recuerdo[]>(tx.objectStore('recuerdos').getAll()),
    resultado<Ajuste[]>(tx.objectStore('ajustes').getAll()),
    resultado<Lectura[]>(tx.objectStore('lecturas').getAll()),
    resultado<Intento[]>(tx.objectStore('intentos').getAll()),
    resultado<Sesion[]>(tx.objectStore('sesiones').getAll()),
    conRepasos ? resultado<Repaso[]>(tx.objectStore('repasos').getAll()) : undefined,
    conActividad ? resultado<Actividad[]>(tx.objectStore('actividad').getAll()) : undefined,
  ]);
  return {
    recuerdos, ajustes, lecturas, intentos, sesiones, repasos: repasos ?? convertir(recuerdos, intentos),
    actividad: actividad ?? reconstruir(recuerdos, intentos, lecturas).actividad,
  };
}

/** Reemplaza todo en una sola transacción: si algo falla, queda lo anterior. */
export async function reemplazarTodo(datos: Datos): Promise<void> {
  const bd = await abrir();
  const tx = bd.transaction(presentes(bd), 'readwrite');
  for (const almacen of presentes(bd)) {
    tx.objectStore(almacen).clear();
    for (const fila of datos[almacen]) tx.objectStore(almacen).put(fila);
  }
  await terminar(tx);
}
