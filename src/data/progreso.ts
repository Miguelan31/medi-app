import { useEffect, useState } from 'preact/hooks';
import { CLAVE_REGLA, conservarCompletados, estaCompletado, idRecuerdo } from './avance.ts';
import { borrar, guardar, guardarPaso, leerTodo, reemplazarTodo, type Datos } from './bd.ts';
import { temario } from './contenido.ts';
import type { Ajuste, Intento, Lectura, Recuerdo, Sesion } from './esquema.ts';
import { CLAVE_NIVEL, CLAVE_PRACTICA, resumirEstudio, type Estudio } from './estudio.ts';
import { MATERIA, type NivelId } from './materias.ts';
import type { Eleccion } from './practica.ts';

export type { Estudio } from './estudio.ts';

const VACIO: Datos = { recuerdos: [], ajustes: [], lecturas: [], intentos: [], sesiones: [] };

/** Lo último leído o guardado: con ello cada pantalla aparece completa desde el primer momento. */
let memoria: Datos | undefined;

async function releer(): Promise<Datos> {
  const leidos = await leerTodo().catch(() => undefined);
  memoria = leidos ?? memoria ?? VACIO;
  if (leidos && !leidos.ajustes.some((a) => a.clave === CLAVE_REGLA)) await pasarARegla(leidos);
  return memoria;
}

/** Una sola vez: lo que se completó respondiendo preguntas queda marcado como completado. */
async function pasarARegla(datos: Datos): Promise<void> {
  const nuevas = conservarCompletados(temario, datos.lecturas, datos.recuerdos);
  memoria = { ...datos, lecturas: nuevas.reduce((l, n) => cambiar(l, n, (v) => v.leccion === n.leccion), datos.lecturas) };
  try {
    for (const lectura of nuevas) await guardar('lecturas', lectura);
    await guardarAjuste({ clave: CLAVE_REGLA, valor: 'si' });
  } catch {
    // Sin acceso a los datos se intentará en la próxima apertura; mientras tanto vale lo de la memoria.
  }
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
  // Lo completado no se pierde, venga de donde venga el guardado.
  const terminada = datos.terminada || estaCompletado(memoria?.lecturas ?? [], datos.leccion);
  const lectura = { ...datos, terminada, fecha: new Date().toISOString() };
  await guardar('lecturas', lectura);
  if (memoria) memoria = { ...memoria, lecturas: cambiar(memoria.lecturas, lectura, (l) => l.leccion === lectura.leccion) };
}

/** Marca el tema como completado. Devuelve `true` solo la primera vez. */
export async function completarLectura(datos: Omit<Lectura, 'fecha' | 'terminada'>): Promise<boolean> {
  const primera = !estaCompletado(memoria?.lecturas ?? [], datos.leccion);
  await guardarLectura({ ...datos, terminada: true });
  return primera;
}

/** Guarda una respuesta de memoria. Es repaso: no completa el tema. */
export const guardarRespuesta = (leccion: string, pregunta: string, recordada: boolean): Promise<void> =>
  guardarRecuerdo({ id: idRecuerdo(leccion, pregunta), leccion, materia: MATERIA.id, recordada, fecha: new Date().toISOString() });
