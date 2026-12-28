import { temario } from 'virtual:temario';
import { estaPublicada, type FichaLeccion, type FichaPublicada } from './ficha.ts';
import type { Leccion } from './leccion.ts';
import type { NivelId } from './materias.ts';

export type { FichaLeccion, FichaPublicada } from './ficha.ts';
export { estaPublicada, temario };

export const leccionesDe = (nivel: NivelId): FichaLeccion[] => temario.filter((l) => l.nivel === nivel);

export const buscarLeccion = (id: string | undefined): FichaPublicada | undefined =>
  temario.filter(estaPublicada).find((l) => l.id === id);

const CACHE = 'lecciones';
const abiertas = new Map<string, Leccion>();

/** La lección, si ya se abrió desde que se inició la app. */
export const leccionAbierta = (ficha: FichaPublicada): Leccion | undefined => abiertas.get(ficha.id);

export async function cargarLeccion(ficha: FichaPublicada): Promise<Leccion> {
  const leccion = abiertas.get(ficha.id) ?? (await descargar(ficha));
  abiertas.set(ficha.id, leccion);
  return leccion;
}


/**
 * Descarga la lección al abrirla y la guarda para usarla sin internet.
 * Si hay una versión nueva pero no hay conexión, sirve la última guardada.
 */
async function descargar({ id, publicada }: FichaPublicada): Promise<Leccion> {
  const url = new URL(import.meta.env.BASE_URL + publicada.archivo, location.origin).href;
  const cache = 'caches' in globalThis ? await caches.open(CACHE).catch(() => undefined) : undefined;
  const guardada = await cache?.match(url);
  if (guardada) return guardada.json() as Promise<Leccion>;

  const anteriores = (await cache?.keys())?.filter((r) => r.url.includes(`/lecciones/${id}.`)) ?? [];
  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok) throw new Error(`Respuesta ${respuesta.status}`);
    const leccion = (await respuesta.clone().json()) as Leccion;
    if (cache) {
      await cache.put(url, respuesta).catch(() => undefined);
      await Promise.all(anteriores.map((r) => cache.delete(r)));
    }
    return leccion;
  } catch (error) {
    const anterior = anteriores[0] && (await cache?.match(anteriores[0]));
    if (anterior) return anterior.json() as Promise<Leccion>;
    throw error;
  }
}
