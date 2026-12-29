import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { esTipoFuente, type Fuente } from '../src/data/leccion.ts';
import { NIVELES, type NivelId } from '../src/data/materias.ts';
import { MODULOS, type ModuloId } from '../src/data/modulos.ts';

export interface Imagen {
  /** Dónde está, para copiarla al compilar. */
  origen: string;
  peso: number;
  /** Cambia con el contenido: así una imagen nueva nunca se confunde con la guardada. */
  huella: string;
}

/** Lectura de `content/` y del registro de fuentes. No decide si algo es válido. */
export interface Leccion {
  /** Partes de la ruta dentro de content: materia, nivel, lección. */
  ruta: string[];
  campos: Record<string, string>;
  cuerpo: string;
  /** Contenido de preguntas.json, o `undefined` si falta o no se puede leer. */
  preguntas: unknown;
  /** Contenido de graficas.json, `{}` si no existe o `undefined` si no se puede leer. */
  graficas: unknown;
  /** Contenido de practica.json: `null` si no existe o `undefined` si no se puede leer. */
  practica: unknown;
  /** Archivos SVG de la carpeta, por nombre. */
  graficos: Record<string, string>;
  /** Dibujos WebP de las ilustraciones, por nombre. */
  imagenes: Record<string, Imagen>;
}
/** Lección prevista en content/<materia>/temario.md. */
export interface Prevista {
  id: string;
  titulo: string;
  materia: string;
  nivel: NivelId | undefined;
  modulo: ModuloId | undefined;
  orden: number;
}

export function leerFrontmatter(texto: string): Pick<Leccion, 'campos' | 'cuerpo'> {
  const partes = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/.exec(texto);
  const campos: Record<string, string> = {};
  for (const linea of partes?.[1]?.split(/\r?\n/) ?? []) {
    const corte = linea.indexOf(':');
    if (corte > 0) campos[linea.slice(0, corte).trim()] = linea.slice(corte + 1).trim();
  }
  return { campos, cuerpo: partes?.[2] ?? texto };
}

export const lista = (valor: string | undefined): string[] =>
  (valor ?? '').split(',').map((v) => v.trim()).filter(Boolean);

function leerJson(archivo: string): unknown {
  try {
    return JSON.parse(readFileSync(archivo, 'utf8'));
  } catch {
    return undefined;
  }
}

function leerGraficos(carpeta: string): Record<string, string> {
  const nombres = readdirSync(carpeta).filter((n) => n.endsWith('.svg'));
  return Object.fromEntries(nombres.map((n) => [n, readFileSync(join(carpeta, n), 'utf8').trim()]));
}

function leerImagenes(carpeta: string): Record<string, Imagen> {
  return Object.fromEntries(readdirSync(carpeta).filter((n) => n.endsWith('.webp')).map((n) => {
    const origen = join(carpeta, n);
    const datos = readFileSync(origen);
    return [n, { origen, peso: datos.length, huella: createHash('sha256').update(datos).digest('hex').slice(0, 8) }];
  }));
}

/** Lee `## Nivel`, `### 1. Módulo` y sus puntos `1. id | Título`. */
export function leerTemario(materia: string, markdown: string): Prevista[] {
  let nivel: NivelId | undefined;
  let modulo: ModuloId | undefined;
  return markdown.split(/\r?\n/).flatMap((linea) => {
    const titulo = /^##\s+(.+?)\s*$/.exec(linea)?.[1];
    if (titulo) {
      nivel = NIVELES.find((n) => n.nombre === titulo)?.id;
      modulo = undefined;
    }
    const grupo = /^###\s+(.+?)\s*$/.exec(linea)?.[1];
    if (grupo) modulo = MODULOS.find((m, i) => `${i + 1}. ${m.nombre}` === grupo)?.id;
    const [, orden, id = '', nombre = ''] = /^(\d+)\.\s*([^|]*?)\s*(?:\|\s*(.*?)\s*)?$/.exec(linea) ?? [];
    return orden ? [{ id, titulo: nombre, materia, nivel, modulo, orden: Number(orden) }] : [];
  });
}

export function leerTemarios(carpeta: string): Prevista[] {
  if (!existsSync(carpeta)) return [];
  return readdirSync(carpeta).flatMap((materia) => {
    const archivo = join(carpeta, materia, 'temario.md');
    return existsSync(archivo) ? leerTemario(materia, readFileSync(archivo, 'utf8')) : [];
  });
}

export function leerLecciones(carpeta: string): Leccion[] {
  if (!existsSync(carpeta)) return [];
  return readdirSync(carpeta, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name === 'leccion.md')
    .map((e) => ({
      ruta: relative(carpeta, e.parentPath).split(sep),
      ...leerFrontmatter(readFileSync(join(e.parentPath, e.name), 'utf8')),
      preguntas: leerJson(join(e.parentPath, 'preguntas.json')),
      graficas: existsSync(join(e.parentPath, 'graficas.json')) ? leerJson(join(e.parentPath, 'graficas.json')) : {},
      practica: existsSync(join(e.parentPath, 'practica.json')) ? leerJson(join(e.parentPath, 'practica.json')) : null,
      graficos: leerGraficos(e.parentPath),
      imagenes: leerImagenes(e.parentPath),
    }))
    .sort((a, b) => a.ruta.join('/').localeCompare(b.ruta.join('/')));
}

/** Lee la tabla de docs/fuentes.md: id | título | organización | año | tipo | evidencia | consulta | enlace | nota. */
export function leerFuentes(markdown: string): Fuente[] {
  return markdown
    .split(/\r?\n/)
    .filter((l) => l.startsWith('|'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
    .filter((c) => c.length === 9 && c[0] !== 'id' && !/^:?-+:?$/.test(c[0] ?? ''))
    .map(([id = '', titulo = '', organizacion = '', anio = '', tipo, evidencia = '', consulta = '', enlace = '', nota = '']) => ({
      id, titulo, organizacion, anio, tipo: esTipoFuente(tipo) ? tipo : undefined, evidencia, consulta, enlace, nota,
    }));
}
