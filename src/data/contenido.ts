import { temario } from 'virtual:temario';
import { estaPublicada, tienePractica, type FichaConPractica, type FichaLeccion, type FichaPublicada } from './ficha.ts';
import type { Leccion } from './leccion.ts';
import type { NivelId } from './materias.ts';
import type { Banco } from './practica.ts';

export type { FichaConPractica, FichaLeccion, FichaPublicada } from './ficha.ts';
export { estaPublicada, temario, tienePractica };

export const leccionesDe = (nivel: NivelId): FichaLeccion[] => temario.filter((l) => l.nivel === nivel);

export const buscarLeccion = (id: string | undefined): FichaPublicada | undefined =>
  temario.filter(estaPublicada).find((l) => l.id === id);

const CACHE = 'lecciones';
const abiertas = new Map<string, Leccion>();

/** La lección, si ya se abrió desde que se inició la app. */
export const leccionAbierta = (ficha: FichaPublicada): Leccion | undefined => abiertas.get(ficha.id);

export async function cargarLeccion(ficha: FichaPublicada): Promise<Leccion> {
  const leccion = abiertas.get(ficha.id) ?? (await descargar<Leccion>(ficha.publicada.archivo));
  abiertas.set(ficha.id, leccion);
  return leccion;
}

const bancos = new Map<string, Banco>();

/** Bancos que ya se abrieron, si están todos. */
export function bancosAbiertos(lecciones: string[]): Banco[] | undefined {
  const lista = [...new Set(lecciones)].map((id) => bancos.get(id));
  return lista.every((b) => b !== undefined) ? lista : undefined;
}

/** Preguntas de Práctica de varias lecciones. Las que ya no estén en el temario se omiten. */
export async function cargarBancos(lecciones: string[]): Promise<Banco[]> {
  const fichas = temario.filter(tienePractica).filter((l) => lecciones.includes(l.id));
  return Promise.all(fichas.map(async ({ id, practica }: FichaConPractica) => {
    const banco = bancos.get(id) ?? (await descargar<Banco>(practica.archivo));
    bancos.set(id, banco);
    return banco;
  }));
}

/**
 * Descarga una lección o su banco al abrirlos y los guarda para usarlos sin internet.
 * Si hay una versión nueva pero no hay conexión, sirve la última guardada.
 */
async function descargar<T>(archivo: string): Promise<T> {
  const url = new URL(import.meta.env.BASE_URL + archivo, location.origin).href;
  const cache = 'caches' in globalThis ? await caches.open(CACHE).catch(() => undefined) : undefined;
  const guardada = await cache?.match(url);
  if (guardada) return guardada.json() as Promise<T>;
  // `carpeta/id.huella.json`: lo que cambia entre versiones es la huella.
  const comun = archivo.split('.')[0] ?? archivo;

  const anteriores = (await cache?.keys())?.filter((r) => r.url.includes(`/${comun}.`)) ?? [];
  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok) throw new Error(`Respuesta ${respuesta.status}`);
    const datos = (await respuesta.clone().json()) as T;
    if (cache) {
      await cache.put(url, respuesta).catch(() => undefined);
      await Promise.all(anteriores.map((r) => cache.delete(r)));
    }
    return datos;
  } catch (error) {
    const anterior = anteriores[0] && (await cache?.match(anteriores[0]));
    if (anterior) return anterior.json() as Promise<T>;
    throw error;
  }
}
