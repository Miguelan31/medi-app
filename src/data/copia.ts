import type { Datos } from './bd.ts';
import { VERSION, type Ajuste, type Lectura, type Recuerdo } from './esquema.ts';
import { buscarMateria } from './materias.ts';

/** Formato del archivo de copia. No cambies `tipo`: identifica copias antiguas. */
export interface Copia extends Datos {
  tipo: 'medi-app-progreso';
  version: number;
  creada: string;
}

const TIPO = 'medi-app-progreso';

export const crearCopia = (datos: Datos, ahora = new Date()): Copia => ({
  tipo: TIPO,
  version: VERSION,
  creada: ahora.toISOString(),
  recuerdos: datos.recuerdos,
  ajustes: datos.ajustes,
  lecturas: datos.lecturas,
});

export const nombreArchivo = (copia: Copia): string => `${TIPO}-${copia.creada.slice(0, 10)}.json`;

type Objeto = Record<string, unknown>;
const esObjeto = (v: unknown): v is Objeto => typeof v === 'object' && v !== null && !Array.isArray(v);
const esTexto = (v: unknown): v is string => typeof v === 'string' && v !== '';
const esFecha = (v: unknown): v is string => esTexto(v) && !Number.isNaN(Date.parse(v));

const esRecuerdo = (v: unknown): v is Recuerdo =>
  esObjeto(v) && esTexto(v.id) && esTexto(v.leccion) && esTexto(v.materia) &&
  buscarMateria(v.materia) !== undefined && typeof v.recordada === 'boolean' && esFecha(v.fecha);

const esAjuste = (v: unknown): v is Ajuste =>
  esObjeto(v) && esTexto(v.clave) && typeof v.valor === 'string';

const esLectura = (v: unknown): v is Lectura =>
  esObjeto(v) && esTexto(v.leccion) && esTexto(v.seccion) && typeof v.dentro === 'number' &&
  typeof v.terminada === 'boolean' && esFecha(v.fecha);

/** Lee y revisa un archivo de copia. Lanza un error con un mensaje para mostrar. */
export function leerCopia(texto: string): Copia {
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error('El archivo no se puede leer. Elige una copia descargada desde esta app.');
  }
  if (!esObjeto(datos) || datos.tipo !== TIPO) {
    throw new Error('Este archivo no es una copia de tu progreso.');
  }
  if (!Number.isInteger(datos.version) || (datos.version as number) < 1) {
    throw new Error('La copia no indica una versión válida.');
  }
  if ((datos.version as number) > VERSION) {
    throw new Error('La copia es de una versión más nueva. Actualiza la app y vuelve a intentarlo.');
  }
  const { recuerdos, ajustes, creada } = datos;
  // La versión 1 no guardaba el punto de lectura.
  const lecturas = datos.version === 1 ? [] : datos.lecturas;
  if (
    !esFecha(creada) || !Array.isArray(recuerdos) || !Array.isArray(ajustes) || !Array.isArray(lecturas) ||
    !recuerdos.every(esRecuerdo) || !ajustes.every(esAjuste) || !lecturas.every(esLectura)
  ) {
    throw new Error('La copia está dañada o incompleta. Prueba con otro archivo.');
  }
  return { tipo: TIPO, version: VERSION, creada, recuerdos, ajustes, lecturas };
}
