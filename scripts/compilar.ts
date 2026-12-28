import { createHash } from 'node:crypto';
import type { FichaLeccion } from '../src/data/contenido.ts';
import type { Grafica } from '../src/data/grafica.ts';
import type { Fragmento, Fuente, Leccion as Compilada, Pregunta, Seccion } from '../src/data/leccion.ts';
import type { MateriaId } from '../src/data/materias.ts';
import { lista, type Leccion, type Prevista } from './lecciones.ts';
import { leerSecciones } from './markdown.ts';

export interface Salida {
  temario: FichaLeccion[];
  /** Contenido de cada lección, por ruta de archivo. */
  archivos: Record<string, string>;
}

function fragmentos(secciones: Seccion[]): Fragmento[] {
  return secciones.flatMap((s) => s.bloques).flatMap((b) => {
    if (b.tipo === 'parrafo') return b.texto;
    if (b.tipo === 'lista') return b.puntos.flat();
    return b.tipo === 'tabla' ? [...b.cabecera, ...b.filas.flat()].flat() : [];
  });
}

function compilarLeccion(leccion: Leccion, fuentes: Fuente[]): Compilada {
  const secciones = leerSecciones(leccion.cuerpo, leccion.graficos, leccion.graficas as Record<string, Grafica>);
  // Las fuentes se numeran en el orden en que aparecen en el texto.
  const citadas = fragmentos(secciones).flatMap((f) => (typeof f === 'object' && 'citas' in f ? f.citas : []));
  const orden = [...new Set([...citadas, ...lista(leccion.campos.fuentes)])];
  return {
    id: leccion.campos.id ?? '',
    secciones,
    preguntas: (Array.isArray(leccion.preguntas) ? leccion.preguntas : []) as Pregunta[],
    fuentes: orden.flatMap((id) => fuentes.find((f) => f.id === id) ?? []),
  };
}

/** Los borradores solo se incluyen si se piden, es decir, en modo local. */
export function compilar(
  previstas: Prevista[], lecciones: Leccion[], fuentes: Fuente[], conBorradores = false,
): Salida {
  const archivos: Salida['archivos'] = {};
  const temario = previstas.map((prevista): FichaLeccion => {
    const { id, titulo, orden } = prevista;
    const ficha = {
      id, titulo, orden, materia: prevista.materia as MateriaId, nivel: prevista.nivel ?? ('basico' as const),
    };
    const leccion = lecciones.find((l) => l.campos.id === id);
    const borrador = leccion?.campos.estado !== 'verificado';
    if (!leccion || (borrador && !conBorradores)) return ficha;
    const compilada = compilarLeccion(leccion, fuentes);
    const texto = JSON.stringify(compilada);
    const archivo = `lecciones/${id}.${createHash('sha256').update(texto).digest('hex').slice(0, 8)}.json`;
    archivos[archivo] = texto;
    const preguntas = compilada.preguntas.map((p) => p.id);
    return { ...ficha, publicada: { minutos: Number(leccion.campos.minutos), preguntas, archivo, borrador } };
  });
  return { temario, archivos };
}
