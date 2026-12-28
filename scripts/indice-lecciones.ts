import type { Plugin } from 'vite';
import type { FichaLeccion } from '../src/data/contenido.ts';
import { NIVELES, type MateriaId, type NivelId } from '../src/data/materias.ts';
import { leerLecciones } from './lecciones.ts';

const ID = 'virtual:indice-lecciones';

/** Solo las verificadas: los borradores nunca llegan a la app publicada. */
export function crearIndice(carpeta: string): FichaLeccion[] {
  const nivel = (l: FichaLeccion): number => NIVELES.findIndex((n) => n.id === l.nivel);
  return leerLecciones(carpeta)
    .filter((l) => l.campos.estado === 'verificado')
    .map(({ campos: c, preguntas }) => ({
      id: c.id ?? '',
      titulo: c.titulo ?? '',
      materia: c.materia as MateriaId,
      nivel: c.nivel as NivelId,
      orden: Number(c.orden),
      minutos: Number(c.minutos),
      preguntas: Array.isArray(preguntas) ? preguntas.length : 0,
    }))
    .sort((a, b) => nivel(a) - nivel(b) || a.orden - b.orden);
}

/** Módulo virtual con las fichas de las lecciones, creado al compilar. */
export const indiceLecciones = (carpeta = 'content'): Plugin => ({
  name: 'indice-lecciones',
  resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
  load: (id) =>
    id === `\0${ID}` ? `export const lecciones = ${JSON.stringify(crearIndice(carpeta))};` : undefined,
});
