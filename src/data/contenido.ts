import { temario } from 'virtual:temario';
import type { Leccion } from './leccion.ts';
import type { MateriaId, NivelId } from './materias.ts';

/** Datos de una lección que ya se puede abrir. */
export interface Publicada {
  minutos: number;
  /** Ids de sus preguntas. */
  preguntas: string[];
  archivo: string;
  /** Solo en modo local: la app publicada nunca recibe borradores. */
  borrador: boolean;
}

/** Lección prevista en el temario, esté o no publicada. */
export interface FichaLeccion {
  id: string;
  titulo: string;
  materia: MateriaId;
  nivel: NivelId;
  orden: number;
  publicada?: Publicada;
}
export type FichaPublicada = FichaLeccion & { publicada: Publicada };

export { temario };

export const estaPublicada = (l: FichaLeccion): l is FichaPublicada => l.publicada !== undefined;

export const leccionesDe = (materia: MateriaId, nivel?: NivelId): FichaLeccion[] =>
  temario.filter((l) => l.materia === materia && (!nivel || l.nivel === nivel));

export const buscarLeccion = (id: string | undefined): FichaPublicada | undefined =>
  temario.filter(estaPublicada).find((l) => l.id === id);

const CACHE = 'lecciones';

/**
 * Descarga la lección al abrirla y la guarda para usarla sin internet.
 * Si hay una versión nueva pero no hay conexión, sirve la última guardada.
 */
export async function cargarLeccion({ id, publicada }: FichaPublicada): Promise<Leccion> {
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
