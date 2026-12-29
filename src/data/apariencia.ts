import { guardar, leer } from './bd.ts';

export type Apariencia = 'automatico' | 'claro' | 'oscuro';
export const APARIENCIAS: readonly { id: Apariencia; nombre: string }[] = [
  { id: 'automatico', nombre: 'Automático' },
  { id: 'claro', nombre: 'Claro' },
  { id: 'oscuro', nombre: 'Oscuro' },
];

/** Se guarda con los demás ajustes, así que también viaja en la copia. */
export const CLAVE_APARIENCIA = 'apariencia';
/** Copia rápida, que src/arranque.js puede leer antes del primer dibujo. Manda lo que diga IndexedDB. */
export const CLAVE_RAPIDA = 'medi-app-apariencia';

/** Cualquier valor desconocido, o ninguno, es Automático. */
export const entender = (valor: string | null | undefined): Apariencia =>
  APARIENCIAS.find((a) => a.id === valor)?.id ?? 'automatico';

export const esOscuro = (elegida: Apariencia, sistemaOscuro: boolean): boolean =>
  elegida === 'automatico' ? sistemaOscuro : elegida === 'oscuro';

export function leerRapida(): Apariencia {
  try {
    return entender(localStorage.getItem(CLAVE_RAPIDA));
  } catch {
    return 'automatico';
  }
}

function anotarRapida(elegida: Apariencia): void {
  try {
    localStorage.setItem(CLAVE_RAPIDA, elegida);
  } catch {
    // Sin almacenamiento rápido, el arranque sigue al sistema y se corrige al leer IndexedDB.
  }
}

/** Cambia con cada elección: una lectura que empezó antes ya no vale. */
let turno = 0;

/** Lee lo guardado y pone al día la copia rápida. Si no se puede leer, vale la copia rápida. */
export async function leerApariencia(): Promise<Apariencia> {
  const mio = turno;
  try {
    const guardada = entender((await leer('ajustes', CLAVE_APARIENCIA))?.valor);
    if (mio === turno) anotarRapida(guardada);
  } catch {
    // Se devuelve la copia rápida.
  }
  return leerRapida();
}

export async function guardarApariencia(elegida: Apariencia): Promise<void> {
  turno += 1;
  anotarRapida(elegida);
  await guardar('ajustes', { clave: CLAVE_APARIENCIA, valor: elegida });
}
