import { createHash } from 'node:crypto';
import type { FichaLeccion } from '../src/data/contenido.ts';
import { dividir } from '../src/data/partes.ts';
import type { Grafica } from '../src/data/grafica.ts';
import { conRutas } from './dibujos-graficas.ts';
import type { Banco, PreguntaPractica } from '../src/data/practica.ts';
import { esDeClase, versionesDe, type Clase } from '../src/data/versiones.ts';
import type { Fragmento, Fuente, Leccion as Compilada, Pregunta, Seccion } from '../src/data/leccion.ts';
import { lista, type Leccion, type Prevista } from './lecciones.ts';
import { leerSecciones } from './markdown.ts';

export interface Salida {
  temario: FichaLeccion[];
  /** Contenido de cada lección, por ruta de archivo. */
  archivos: Record<string, string>;
  /** Dibujos que se copian tal cual: ruta en la app y archivo de origen. */
  imagenes: Record<string, string>;
}

/** Ruta de un dibujo en la app, relativa a la página. */
const rutaImagen = (leccion: string, id: string, huella: string): string => `ilustraciones/${leccion}-${id}.${huella}.webp`;

/** Cada ilustración con la ruta definitiva de su dibujo, por su nombre en el Markdown. */
const ilustraciones = ({ campos, graficos, imagenes }: Leccion): Record<string, string> =>
  Object.fromEntries(Object.entries(imagenes).map(([nombre, { huella }]) => {
    const id = nombre.replace(/\.webp$/, '');
    return [`ilustracion:${id}`, (graficos[`${id}.svg`] ?? '').replace(`href="${nombre}"`, `data-href="${rutaImagen(campos.id ?? '', id, huella)}"`)];
  }));

/** Rutas de los dibujos que encabezan una tabla. */
const dibujosDeTabla = ({ campos, imagenes }: Leccion): Record<string, string> =>
  Object.fromEntries(Object.entries(imagenes).map(([nombre, { huella }]) => {
    const id = nombre.replace(/\.webp$/, '');
    return [`dibujo:${id}`, rutaImagen(campos.id ?? '', id, huella)];
  }));

/** Las gráficas con la ruta definitiva de sus dibujos. */
const graficasDe = ({ campos, graficas, imagenes }: Leccion): Record<string, Grafica> =>
  conRutas(graficas as Record<string, Grafica>, (id) => rutaImagen(campos.id ?? '', id, imagenes[`${id}.webp`]?.huella ?? ''));

function fragmentos(secciones: Seccion[]): Fragmento[] {
  return secciones.flatMap((s) => s.bloques).flatMap((b) => {
    if (b.tipo === 'parrafo') return b.texto;
    if (b.tipo === 'lista') return b.puntos.flat();
    return b.tipo === 'tabla' ? [...b.cabecera, ...b.filas.flat()].flat() : [];
  });
}

function compilarLeccion(leccion: Leccion, fuentes: Fuente[]): Compilada {
  const secciones = leerSecciones(leccion.cuerpo, { ...leccion.graficos, ...ilustraciones(leccion), ...dibujosDeTabla(leccion) }, graficasDe(leccion));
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

/** Lo que descarga Práctica: preguntas, fuentes en el orden de la lección y solo las gráficas que usan. */
/** Quita las variantes sin aprobar, salvo en las versiones de prueba. */
function aprobadas({ variantes = [], ...pregunta }: PreguntaPractica, conBorradores: boolean): PreguntaPractica {
  const listas = variantes.filter((v) => conBorradores || !v.borrador).map(({ borrador: _, ...v }) => v);
  return { ...pregunta, ...(listas.length > 0 && { variantes: listas }) };
}

function compilarBanco(leccion: Leccion, fuentes: Fuente[], conBorradores: boolean): Banco {
  const preguntas = (leccion.practica as { preguntas: PreguntaPractica[] }).preguntas.map((p) => aprobadas(p, conBorradores));
  const usadas = new Set(preguntas.map((p) => p.grafica?.id));
  const citadas = new Set(preguntas.flatMap(versionesDe).flatMap((v) => v.pregunta.fuentes));
  const graficas = Object.entries(leccion.graficas as Record<string, Grafica>).filter(([id]) => usadas.has(id));
  return { leccion: leccion.campos.id ?? '', preguntas, fuentes: fuentes.filter((f) => citadas.has(f.id)), graficas: Object.fromEntries(graficas) };
}

/** Los borradores solo se incluyen si se piden, es decir, en modo local. */
export function compilar(
  previstas: Prevista[], lecciones: Leccion[], fuentes: Fuente[], conBorradores = false,
): Salida {
  const archivos: Salida['archivos'] = {};
  const imagenes: Salida['imagenes'] = {};
  const temario = previstas.map((prevista): FichaLeccion => {
    const { id, titulo, orden } = prevista;
    const ficha = { id, titulo, orden, nivel: prevista.nivel ?? ('basico' as const), modulo: prevista.modulo ?? ('anatomia-fisiologia' as const) };
    const leccion = lecciones.find((l) => l.campos.id === id);
    const borrador = leccion?.campos.estado !== 'verificado';
    if (!leccion || (borrador && !conBorradores)) return ficha;
    const compilada = compilarLeccion(leccion, fuentes);
    for (const [nombre, { origen, huella }] of Object.entries(leccion.imagenes)) imagenes[rutaImagen(id, nombre.replace(/\.webp$/, ''), huella)] = origen;
    const guardar = (carpeta: string, datos: unknown): string => {
      const texto = JSON.stringify(datos);
      const archivo = `${carpeta}/${id}.${createHash('sha256').update(texto).digest('hex').slice(0, 8)}.json`;
      archivos[archivo] = texto;
      return archivo;
    };
    const archivo = guardar('lecciones', compilada);
    const preguntas = compilada.preguntas.map((p) => p.id);
    const publicada = { minutos: Number(leccion.campos.minutos), partes: dividir(compilada.secciones).length, preguntas, archivo, borrador, revisado: leccion.campos.revisado ?? '' };
    // El banco tiene su propio estado: sin aprobar no sale de aquí, aunque la lección esté publicada.
    const banco = leccion.practica as { estado?: string } | null | undefined;
    if (!banco || (banco.estado !== 'verificado' && !conBorradores)) return { ...ficha, publicada };
    const listo = compilarBanco(leccion, compilada.fuentes, conBorradores);
    const de = (clase: Clase): number[] => listo.preguntas.flatMap((p, i) => (versionesDe(p).some((v) => esDeClase(v.pregunta, clase)) ? [i] : []));
    const practica = { preguntas: listo.preguntas.map((p) => p.id), casos: de('caso'), conceptos: de('concepto'), archivo: guardar('practica', listo), borrador: banco.estado !== 'verificado' };
    return { ...ficha, publicada, practica };
  });
  return { temario, archivos, imagenes };
}
