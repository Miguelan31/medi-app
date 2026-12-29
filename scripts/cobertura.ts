import { existsSync, readFileSync } from 'node:fs';
import type { Leccion, Prevista } from './lecciones.ts';
import { leerSecciones } from './markdown.ts';

/** Punto que la materia debe explicar, de docs/cobertura.md. */
export interface Punto {
  grupo: string;
  punto: string;
  leccion: string;
  apartado: string;
  estado: string;
}

export function leerCobertura(markdown: string): Punto[] {
  let grupo = '';
  return markdown.split(/\r?\n/).flatMap((linea) => {
    grupo = /^## (.+)$/.exec(linea)?.[1]?.trim() ?? grupo;
    const celdas = linea.startsWith('|') ? linea.split('|').slice(1, -1).map((c) => c.trim()) : [];
    const [punto = '', leccion = '', apartado = '', estado = ''] = celdas;
    return celdas.length === 4 && punto !== 'punto' && !/^:?-+:?$/.test(punto) ? [{ grupo, punto, leccion, apartado, estado }] : [];
  });
}

export const cargarCobertura = (archivo = 'docs/cobertura.md'): Punto[] =>
  existsSync(archivo) ? leerCobertura(readFileSync(archivo, 'utf8')) : [];

const estadoReal = (leccion: Leccion | undefined): string =>
  !leccion ? 'En preparación' : leccion.campos.estado === 'verificado' ? 'Verificado' : 'Borrador';

/** Ids de los apartados y subtítulos de una lección. */
export const partesDe = (cuerpo: string): Set<string> =>
  new Set(leerSecciones(cuerpo).flatMap((s) => [s.id, ...s.bloques.flatMap((b) => (b.tipo === 'subtitulo' ? [b.id] : []))]));

/** Avisos: puntos sin lección, sin apartado o con un estado que ya no es el real, y lecciones que no explican ningún punto. */
export function revisarCobertura(puntos: Punto[], temario: Prevista[], lecciones: Leccion[]): string[] {
  const avisos: string[] = [];
  const vistos = new Set<string>();
  for (const { grupo, punto, leccion: id, apartado, estado } of puntos) {
    const avisar = (x: string): void => void avisos.push(`cobertura, ${grupo}, "${punto}": ${x}`);
    if (vistos.has(`${grupo}/${punto}`)) avisar('está repetido');
    vistos.add(`${grupo}/${punto}`);
    if (!id) { avisar('ninguna lección lo trata'); continue; }
    if (!temario.some((t) => t.id === id)) { avisar(`la lección "${id}" no está en el temario`); continue; }
    const leccion = lecciones.find((l) => l.campos.id === id);
    if (estado !== estadoReal(leccion)) avisar(`el estado debería ser "${estadoReal(leccion)}"`);
    if (leccion && !partesDe(leccion.cuerpo).has(apartado)) avisar(apartado ? `la lección no tiene el apartado "${apartado}"` : 'falta el apartado que lo explica');
  }
  const cubiertas = new Set(puntos.map((p) => p.leccion));
  for (const { id } of temario) if (!cubiertas.has(id)) avisos.push(`cobertura: la lección "${id}" no trata ningún punto`);
  return avisos;
}
