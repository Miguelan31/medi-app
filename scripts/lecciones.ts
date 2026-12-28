import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

/** Lectura de `content/` y del registro de fuentes. No decide si algo es válido. */
export interface Leccion {
  /** Partes de la ruta dentro de content: materia, nivel, lección. */
  ruta: string[];
  campos: Record<string, string>;
  cuerpo: string;
  /** Contenido de preguntas.json, o `undefined` si falta o no se puede leer. */
  preguntas: unknown;
}
export interface Fuente {
  id: string;
  anio: string;
  oficial: boolean;
  enlace: string;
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

function leerPreguntas(archivo: string): unknown {
  try {
    return JSON.parse(readFileSync(archivo, 'utf8'));
  } catch {
    return undefined;
  }
}

export function leerLecciones(carpeta: string): Leccion[] {
  if (!existsSync(carpeta)) return [];
  return readdirSync(carpeta, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name === 'leccion.md')
    .map((e) => ({
      ruta: relative(carpeta, e.parentPath).split(sep),
      ...leerFrontmatter(readFileSync(join(e.parentPath, e.name), 'utf8')),
      preguntas: leerPreguntas(join(e.parentPath, 'preguntas.json')),
    }))
    .sort((a, b) => a.ruta.join('/').localeCompare(b.ruta.join('/')));
}

/** Lee la tabla de docs/fuentes.md: id | título | organización | año | oficial | enlace. */
export function leerFuentes(markdown: string): Fuente[] {
  return markdown
    .split(/\r?\n/)
    .filter((l) => l.startsWith('|'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
    .filter((c) => c.length === 6 && c[0] !== 'id' && !/^:?-+:?$/.test(c[0] ?? ''))
    .map(([id = '', , , anio = '', oficial = '', enlace = '']) => ({
      id, anio, oficial: /^s[ií]$/i.test(oficial), enlace,
    }));
}
