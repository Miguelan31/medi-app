import type { Bloque, Fragmento, Seccion } from './leccion.ts';
import type { Lectura } from './esquema.ts';
import { vistosAlAbrir } from './vistos.ts';

/** Una página de la lectura: un apartado, sin dividir. "Idea central" une dos. */
export interface Parte {
  id: string;
  titulo: string;
  bloques: Bloque[];
  /** Apartados del texto que contiene. Con sus `id` se guarda lo leído. */
  secciones: string[];
}

const OBJETIVOS = 'que-vas-a-poder-explicar';
const IDEA = 'idea-central';

/** Cada apartado es una parte. Lo que se va a poder explicar cierra "Idea central". */
export function dividir(secciones: Seccion[]): Parte[] {
  const objetivos = secciones.find((s) => s.id === OBJETIVOS);
  const unir = objetivos && secciones.some((s) => s.id === IDEA);
  return secciones.filter((s) => !unir || s !== objetivos).map(({ id, titulo, bloques }) => {
    const une = unir && id === IDEA;
    const todos: Bloque[] = une
      ? [...bloques, { tipo: 'subtitulo', id: OBJETIVOS, texto: 'Al terminar vas a poder explicar' }, ...objetivos.bloques]
      : bloques;
    return { id, titulo, bloques: todos, secciones: une ? [OBJETIVOS, id] : [id] };
  });
}

/** Parte que contiene un apartado o un subtítulo. */
export const parteCon = (partes: Parte[], id: string | undefined): Parte | undefined =>
  partes.find((p) => p.id === id || p.secciones.includes(id ?? '')) ??
  partes.find((p) => p.bloques.some((b) => b.tipo === 'subtitulo' && b.id === id));

/** Partes ya leídas, también con lo guardado antes de leer por partes. En la que une dos apartados basta uno. */
export function leidasAlAbrir(partes: Parte[], lectura: Lectura | undefined): Set<string> {
  if (lectura?.terminada) return new Set(partes.map((p) => p.id));
  // El orden de antes: lo que se va a poder explicar iba primero.
  const vistos = new Set(vistosAlAbrir(partes.flatMap((p) => p.secciones), lectura));
  return new Set(partes.filter((p) => p.secciones.some((s) => vistos.has(s))).map((p) => p.id));
}

/** Cuántas partes se llevan leídas, sin abrir la lección. Las lecturas antiguas no lo guardaban: `undefined`. */
export const cuantasLeidas = (lectura: Lectura | undefined): number | undefined =>
  lectura?.vistos && new Set(lectura.vistos.map((id) => (id === OBJETIVOS ? IDEA : id))).size;

/** La parte en que se quedó, si no la terminó; si no, la siguiente sin leer. */
export function porSeguir(partes: Parte[], leidas: ReadonlySet<string>, punto: string | undefined): Parte | undefined {
  const actual = partes.findIndex((p) => p === parteCon(partes, punto));
  const faltan = partes.filter((p) => !leidas.has(p.id));
  return faltan.find((p) => partes.indexOf(p) >= actual) ?? faltan[0];
}

/** Une lo guardado con lo nuevo: ni lo leído ni lo completado se pierden, aunque otra pestaña guarde a la vez. */
export function unirLectura(previa: Lectura | undefined, nueva: Lectura): Lectura {
  const vistos = new Set([...(previa?.vistos ?? []), ...(nueva.vistos ?? [])]);
  const completada = previa?.completada ?? nueva.completada;
  return { ...nueva, terminada: nueva.terminada || Boolean(previa?.terminada), ...(completada && { completada }), ...((previa?.vistos ?? nueva.vistos) && { vistos: [...vistos] }) };
}

const citasDe = (texto: Fragmento[]): string[] => texto.flatMap((f) => (typeof f === 'object' && 'citas' in f ? f.citas : []));

/** Fuentes de los datos de una gráfica: están en cada `respaldo`. */
function respaldos(dato: unknown): string[] {
  if (Array.isArray(dato)) return dato.flatMap(respaldos);
  if (typeof dato !== 'object' || dato === null) return [];
  return Object.entries(dato).flatMap(([clave, valor]) => (clave === 'fuente' && typeof valor === 'string' ? [valor] : respaldos(valor)));
}

/** Fuentes que se citan en unos bloques. */
export const citadas = (bloques: Bloque[]): string[] => [...new Set(bloques.flatMap((b) => {
  switch (b.tipo) {
    case 'parrafo': return citasDe(b.texto);
    case 'lista': return b.puntos.flatMap(citasDe);
    case 'tabla': return [...b.cabecera, ...b.filas.flat()].flatMap(citasDe);
    case 'interactiva': return respaldos(b.grafica);
    default: return [];
  }
}))];
