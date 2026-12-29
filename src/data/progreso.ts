import { useEffect, useState } from 'preact/hooks';
import { idRecuerdo } from './avance.ts';
import { borrar, guardar, guardarPaso, leerTodo, reemplazarTodo, type Datos } from './bd.ts';
import { temario, type FichaPublicada } from './contenido.ts';
import type { Ajuste, Intento, Lectura, Recuerdo, Sesion } from './esquema.ts';
import { CLAVE_NIVEL, CLAVE_PRACTICA, resumirEstudio, type Estudio } from './estudio.ts';
import { MATERIA, type NivelId } from './materias.ts';
import type { Eleccion } from './practica.ts';

export type { Estudio } from './estudio.ts';

const VACIO: Datos = { recuerdos: [], ajustes: [], lecturas: [], intentos: [], sesiones: [] };

/** Lo último leído o guardado: con ello cada pantalla aparece completa desde el primer momento. */
let memoria: Datos | undefined;

async function releer(): Promise<Datos> {
  return (memoria = await leerTodo().catch(() => memoria ?? VACIO));
}

/** Deja los datos listos antes de mostrar una pantalla. */
export async function prepararProgreso(): Promise<void> {
  if (!memoria) await releer();
}

export async function importarProgreso(datos: Datos): Promise<void> {
  await reemplazarTodo(datos);
  await releer();
}

const cambiar = <T>(filas: T[], nueva: T, igual: (f: T) => boolean): T[] => [...filas.filter((f) => !igual(f)), nueva];

async function guardarAjuste(ajuste: Ajuste): Promise<void> {
  await guardar('ajustes', ajuste);
  if (memoria) memoria = { ...memoria, ajustes: cambiar(memoria.ajustes, ajuste, (a) => a.clave === ajuste.clave) };
}

async function guardarRecuerdo(recuerdo: Recuerdo): Promise<void> {
  await guardar('recuerdos', recuerdo);
  if (memoria) memoria = { ...memoria, recuerdos: cambiar(memoria.recuerdos, recuerdo, (r) => r.id === recuerdo.id) };
}

/** Es `undefined` mientras se lee. Sin acceso a los datos, la app sigue sirviendo para leer. */
export function useEstudio(): Estudio | undefined {
  const [estudio, setEstudio] = useState(() => memoria && resumirEstudio(temario, memoria));
  useEffect(() => {
    let activo = true;
    void releer().then((datos) => activo && setEstudio(resumirEstudio(temario, datos)));
    return () => void (activo = false);
  }, []);
  return estudio;
}

export const recordarNivel = (nivel: NivelId): Promise<void> => guardarAjuste({ clave: CLAVE_NIVEL, valor: nivel });

export const recordarEleccion = (eleccion: Eleccion): Promise<void> =>
  guardarAjuste({ clave: CLAVE_PRACTICA, valor: JSON.stringify(eleccion) });

/** La práctica guardada, en curso o terminada, si los datos ya están en memoria. */
export const sesionEnMemoria = (): Sesion | undefined => memoria?.sesiones[0];

export async function guardarSesion(sesion: Sesion): Promise<void> {
  await guardar('sesiones', sesion);
  if (memoria) memoria = { ...memoria, sesiones: [sesion] };
}

export async function descartarSesion(): Promise<void> {
  await borrar('sesiones', 'actual');
  if (memoria) memoria = { ...memoria, sesiones: [] };
}

/** Guarda la respuesta comprobada junto con la práctica, que ya la incluye. */
export async function guardarIntento(datos: Omit<Intento, 'id' | 'fecha'>, sesion: Sesion): Promise<void> {
  const intento = { ...datos, id: idRecuerdo(datos.leccion, datos.pregunta), fecha: new Date().toISOString() };
  await guardarPaso(intento, sesion);
  if (memoria) memoria = { ...memoria, intentos: cambiar(memoria.intentos, intento, (i) => i.id === intento.id), sesiones: [sesion] };
}

/** Punto guardado, si los datos ya están en memoria. */
export const lecturaEnMemoria = (leccion: string): { lectura: Lectura | undefined } | undefined =>
  memoria && { lectura: memoria.lecturas.find((l) => l.leccion === leccion) };

export async function guardarLectura(datos: Omit<Lectura, 'fecha'>): Promise<void> {
  const lectura = { ...datos, fecha: new Date().toISOString() };
  await guardar('lecturas', lectura);
  if (memoria) memoria = { ...memoria, lecturas: cambiar(memoria.lecturas, lectura, (l) => l.leccion === lectura.leccion) };
}

/**
 * Guarda una respuesta de memoria. Devuelve `true` solo si con ella se completa la lección por primera vez.
 */
export async function guardarRespuesta(ficha: FichaPublicada, pregunta: string, recordada: boolean): Promise<boolean> {
  const { id: leccion, publicada } = ficha;
  await guardarRecuerdo({
    id: idRecuerdo(leccion, pregunta), leccion, materia: MATERIA.id, recordada, fecha: new Date().toISOString(),
  });
  const { recuerdos, lecturas } = await releer();
  const previa = lecturas.find((l) => l.leccion === leccion);
  if (previa?.terminada) return false;
  if (publicada.preguntas.some((p) => !recuerdos.some((r) => r.id === idRecuerdo(leccion, p)))) return false;
  await guardarLectura({ leccion, seccion: previa?.seccion ?? 'preguntas', dentro: previa?.dentro ?? 0, terminada: true });
  return true;
}
