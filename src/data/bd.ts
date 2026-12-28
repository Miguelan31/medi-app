import { MIGRACIONES, VERSION, type Ajuste, type Recuerdo } from './esquema.ts';

/** Única puerta a IndexedDB: ningún otro archivo debe usarla directamente. */
const NOMBRE_BD = 'medi-app';

interface Almacenes {
  recuerdos: Recuerdo;
  ajustes: Ajuste;
}
export interface Datos {
  recuerdos: Recuerdo[];
  ajustes: Ajuste[];
}

let conexion: Promise<IDBDatabase> | undefined;

function abrir(): Promise<IDBDatabase> {
  conexion ??= new Promise<IDBDatabase>((resolver, rechazar) => {
    const peticion = indexedDB.open(NOMBRE_BD, VERSION);
    peticion.onupgradeneeded = ({ oldVersion }) => {
      const tx = peticion.transaction;
      if (tx) for (const migrar of MIGRACIONES.slice(oldVersion)) migrar(peticion.result, tx);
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
  }).catch((error: unknown) => {
    conexion = undefined;
    throw error;
  });
  return conexion;
}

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

export async function leerAjuste(clave: string): Promise<string | undefined> {
  const tx = (await abrir()).transaction('ajustes');
  const fila = await resultado<Ajuste | undefined>(tx.objectStore('ajustes').get(clave));
  return fila?.valor;
}

export async function guardar<A extends keyof Almacenes>(almacen: A, fila: Almacenes[A]): Promise<void> {
  const tx = (await abrir()).transaction(almacen, 'readwrite');
  tx.objectStore(almacen).put(fila);
  await terminar(tx);
}

export async function leerTodo(): Promise<Datos> {
  const tx = (await abrir()).transaction(['recuerdos', 'ajustes']);
  const [recuerdos, ajustes] = await Promise.all([
    resultado<Recuerdo[]>(tx.objectStore('recuerdos').getAll()),
    resultado<Ajuste[]>(tx.objectStore('ajustes').getAll()),
  ]);
  return { recuerdos, ajustes };
}

/** Reemplaza todo en una sola transacción: si algo falla, queda lo anterior. */
export async function reemplazarTodo(datos: Datos): Promise<void> {
  const tx = (await abrir()).transaction(['recuerdos', 'ajustes'], 'readwrite');
  for (const almacen of ['recuerdos', 'ajustes'] as const) {
    tx.objectStore(almacen).clear();
    for (const fila of datos[almacen]) tx.objectStore(almacen).put(fila);
  }
  await terminar(tx);
}
