import { guardar, leer } from './bd.ts';

/** Preferencia "Efecto vidrio". Se guarda con los demás ajustes, así que también viaja en la copia. */
const CLAVE = 'efecto-vidrio';

const mostrar = (activo: boolean): void => void (document.documentElement.dataset.vidrio = activo ? 'si' : 'no');

/** Aplica lo guardado. Sin nada guardado, está activado. */
export async function aplicarVidrio(): Promise<boolean> {
  const activo = (await leer('ajustes', CLAVE).catch(() => undefined))?.valor !== 'no';
  mostrar(activo);
  return activo;
}

export async function guardarVidrio(activo: boolean): Promise<void> {
  mostrar(activo);
  await guardar('ajustes', { clave: CLAVE, valor: activo ? 'si' : 'no' });
}
