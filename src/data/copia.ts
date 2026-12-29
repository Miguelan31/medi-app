import { reconstruir } from './actividad.ts';
import type { Datos } from './bd.ts';
import { VERSION, type Actividad, type Ajuste, type Intento, type Lectura, type Recuerdo, type Repaso, type Sesion } from './esquema.ts';
import { esDia } from './dia.ts';
import { convertir, idRepaso } from './repaso.ts';
import { MATERIA, RETIRADAS } from './materias.ts';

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
  intentos: datos.intentos,
  sesiones: datos.sesiones,
  repasos: datos.repasos,
  actividad: datos.actividad,
});

export const nombreArchivo = (copia: Copia): string => `${TIPO}-${copia.creada.slice(0, 10)}.json`;

type Objeto = Record<string, unknown>;
const esObjeto = (v: unknown): v is Objeto => typeof v === 'object' && v !== null && !Array.isArray(v);
const esTexto = (v: unknown): v is string => typeof v === 'string' && v !== '';
const esFecha = (v: unknown): v is string => esTexto(v) && !Number.isNaN(Date.parse(v));

const esRecuerdo = (v: unknown): v is Recuerdo =>
  esObjeto(v) && esTexto(v.id) && esTexto(v.leccion) && esTexto(v.materia) &&
  (v.materia === MATERIA.id || RETIRADAS.includes(v.materia)) && typeof v.recordada === 'boolean' && esFecha(v.fecha);

const esAjuste = (v: unknown): v is Ajuste =>
  esObjeto(v) && esTexto(v.clave) && typeof v.valor === 'string';

const esLectura = (v: unknown): v is Lectura =>
  esObjeto(v) && esTexto(v.leccion) && esTexto(v.seccion) && typeof v.dentro === 'number' &&
  typeof v.terminada === 'boolean' && esFecha(v.fecha) &&
  (v.completada === undefined || esDia(v.completada)) &&
  (v.vistos === undefined || (Array.isArray(v.vistos) && v.vistos.every(esTexto)));

const esIntento = (v: unknown): v is Intento =>
  esObjeto(v) && esTexto(v.id) && esTexto(v.leccion) && esTexto(v.pregunta) && typeof v.acertada === 'boolean' && esFecha(v.fecha) &&
  (v.versiones === undefined || (Array.isArray(v.versiones) && v.versiones.every(esTexto)));

const esSesion = (v: unknown): v is Sesion =>
  esObjeto(v) && v.id === 'actual' && esFecha(v.fecha) && Array.isArray(v.preguntas) &&
  Number.isInteger(v.posicion) && (v.posicion as number) >= 0 && (v.posicion as number) <= v.preguntas.length &&
  v.preguntas.every((p: unknown) => esObjeto(p) && esTexto(p.leccion) && esTexto(p.pregunta) && Array.isArray(p.opciones) &&
    p.opciones.every(esTexto) && (p.version === undefined || esTexto(p.version)) && (p.elegida === undefined || esTexto(p.elegida)));

const esCuenta = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0;
const esActividad = (v: unknown): v is Actividad =>
  esObjeto(v) && esDia(v.dia) && esCuenta(v.preguntas) && esCuenta(v.aciertos) && esCuenta(v.partes);

const esPositivo = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0;
const esRepaso = (v: unknown): v is Repaso =>
  esObjeto(v) && (v.tipo === 'memoria' || v.tipo === 'practica') && esTexto(v.leccion) && esTexto(v.pregunta) &&
  v.id === idRepaso(v.tipo, v.leccion, v.pregunta) && esDia(v.vence) && esDia(v.ultimo) && typeof v.tocaba === 'boolean' &&
  [1, 2, 3, 4].includes(v.nota as number) && esPositivo(v.estabilidad) && esPositivo(v.dificultad) &&
  esPositivo(v.veces) && Number.isInteger(v.fallos) && (v.fallos as number) >= 0;

type SinCalcular = Omit<Datos, 'repasos' | 'actividad'>;

/** Deja solo lo que sirve: una copia antigua puede traer datos de materias que la app ya no tiene. */
function sinRetiradas({ recuerdos, ajustes, lecturas, ...practica }: SinCalcular): SinCalcular {
  const retiradas = new Set(recuerdos.filter((r) => RETIRADAS.includes(r.materia)).map((r) => r.leccion));
  return {
    ...practica,
    recuerdos: recuerdos.filter((r) => !RETIRADAS.includes(r.materia)),
    ajustes: ajustes.filter((a) => !RETIRADAS.some((id) => a.valor === id || a.clave === `nivel-${id}`)),
    lecturas: lecturas.filter((l) => !retiradas.has(l.leccion)),
  };
}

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
  // Las versiones 1 y 2 no tenían Práctica.
  const [intentos, sesiones] = (datos.version as number) < 3 ? [[], []] : [datos.intentos, datos.sesiones];
  // Hasta la versión 3 no había repaso: sale de lo que se respondió.
  const repasos = (datos.version as number) < 4 ? [] : datos.repasos;
  // Hasta la versión 4 no se contaba por día.
  const actividad = (datos.version as number) < 5 ? [] : datos.actividad;
  if (
    !esFecha(creada) || !Array.isArray(recuerdos) || !Array.isArray(ajustes) || !Array.isArray(lecturas) ||
    !recuerdos.every(esRecuerdo) || !ajustes.every(esAjuste) || !lecturas.every(esLectura) ||
    !Array.isArray(intentos) || !Array.isArray(sesiones) || !intentos.every(esIntento) || !sesiones.every(esSesion) ||
    !Array.isArray(repasos) || !repasos.every(esRepaso) || !Array.isArray(actividad) || !actividad.every(esActividad)
  ) {
    throw new Error('La copia está dañada o incompleta. Prueba con otro archivo.');
  }
  const limpios = sinRetiradas({ recuerdos, ajustes, lecturas, intentos, sesiones });
  const previo = reconstruir(limpios.recuerdos, limpios.intentos, limpios.lecturas);
  return {
    tipo: TIPO, version: VERSION, creada, ...limpios,
    lecturas: limpios.lecturas.map((l) => previo.lecturas.find((p) => p.leccion === l.leccion) ?? l),
    repasos: (datos.version as number) < 4 ? convertir(limpios.recuerdos, limpios.intentos) : repasos,
    actividad: (datos.version as number) < 5 ? previo.actividad : actividad,
  };
}
