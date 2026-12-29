import { useEffect, useState } from 'preact/hooks';
import { reconstruir, sumar } from './actividad.ts';
import { CLAVE_TOPE } from './agenda.ts';
import { CLAVE_REGLA, conservarCompletados, idRecuerdo } from './avance.ts';
import { actualizar, borrar, contarPartes, guardar, guardarRespuesta, leerTodo, reemplazarTodo, type Datos } from './bd.ts';
import { temario } from './contenido.ts';
import { diaDe } from './dia.ts';
import type { Actividad, Ajuste, Intento, Lectura, Recuerdo, Sesion } from './esquema.ts';
import { CLAVE_NIVEL, CLAVE_PRACTICA, resumirEstudio, type Estudio } from './estudio.ts';
import { MATERIA, type NivelId } from './materias.ts';
import { cuantasLeidas, unirLectura } from './partes.ts';
import type { Eleccion } from './practica.ts';
import { idRepaso, plazos, responder, type Nota, type Pregunta } from './repaso.ts';
import { anotarVersion } from './versiones.ts';

export type { Estudio } from './estudio.ts';

const VACIO: Datos = { recuerdos: [], ajustes: [], lecturas: [], intentos: [], sesiones: [], repasos: [], actividad: [] };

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
  const nuevas = conservarCompletados(temario, datos.lecturas, datos.recuerdos).map((l) => reconstruir([], [], [l]).lecturas[0] ?? l);
  memoria = { ...datos, lecturas: nuevas.reduce((l, n) => cambiar(l, n, (v) => v.leccion === n.leccion), datos.lecturas) };
  try {
    for (const lectura of nuevas) await guardar('lecturas', lectura);
    await guardarAjuste({ clave: CLAVE_REGLA, valor: 'si' });
  } catch {
    // Sin acceso a los datos se intentará en la próxima apertura; mientras tanto vale lo de la memoria.
  }
}

/** Cambia al importar una copia: lo que estuviera a medias en pantalla ya no vale. */
export let importaciones = 0;

/** Lee otra vez lo guardado: otra pestaña pudo cambiarlo. */
export const actualizarProgreso = async (): Promise<void> => void (await releer());

/** Deja los datos listos antes de mostrar una pantalla. */
export async function prepararProgreso(): Promise<void> {
  if (!memoria) await releer();
}

export async function importarProgreso(datos: Datos): Promise<void> {
  await reemplazarTodo(datos);
  importaciones++;
  await releer();
}

const cambiar = <T>(filas: T[], nueva: T, igual: (f: T) => boolean): T[] => [...filas.filter((f) => !igual(f)), nueva];

async function guardarAjuste(ajuste: Ajuste): Promise<void> {
  await guardar('ajustes', ajuste);
  if (memoria) memoria = { ...memoria, ajustes: cambiar(memoria.ajustes, ajuste, (a) => a.clave === ajuste.clave) };
}

/** Es `undefined` mientras se lee. Sin acceso a los datos, la app sigue sirviendo para leer. */
export function useEstudio(): Estudio | undefined {
  const [estudio, setEstudio] = useState(() => memoria && resumirEstudio(temario, memoria));
  useEffect(() => {
    let activo = true;
    void releer().then((datos) => activo && setEstudio(resumirEstudio(temario, datos)));
    // Al volver a la app puede ser otro día, u otra pestaña pudo guardar algo.
    const alVolver = (): void => {
      if (document.visibilityState === 'visible') void releer().then((datos) => activo && setEstudio(resumirEstudio(temario, datos)));
    };
    document.addEventListener('visibilitychange', alVolver);
    return () => {
      activo = false;
      document.removeEventListener('visibilitychange', alVolver);
    };
  }, []);
  return estudio;
}

export const recordarNivel = (nivel: NivelId): Promise<void> => guardarAjuste({ clave: CLAVE_NIVEL, valor: nivel });

export const recordarTope = (tope: number): Promise<void> => guardarAjuste({ clave: CLAVE_TOPE, valor: String(tope) });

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

/** Refleja en memoria lo que ya se guardó en el día. */
const contarEnMemoria = (dia: string, mas: Parameters<typeof sumar>[2]): Actividad[] => {
  const filas = memoria?.actividad ?? [];
  return cambiar(filas, sumar(filas.find((a) => a.dia === dia), dia, mas), (a) => a.dia === dia);
};

/** Versiones ya vistas de una pregunta de Práctica. */
export const versionesVistas = ({ leccion, pregunta }: { leccion: string; pregunta: string }): string[] | undefined =>
  memoria?.intentos.find((i) => i.id === idRecuerdo(leccion, pregunta))?.versiones;

/** Los repasos guardados, si los datos ya están en memoria. */
export const repasosEnMemoria = (): Datos['repasos'] => memoria?.repasos ?? [];

/**
 * Guarda la respuesta comprobada y cuándo vuelve: acertar equivale a "Bien" y fallar a "Otra vez".
 * En Práctica se guarda a la vez la práctica, que ya la incluye.
 */
export async function guardarIntento({ leccion, pregunta, acertada, version }: Omit<Intento, 'id' | 'fecha' | 'versiones'> & { version?: string | undefined }, sesion?: Sesion): Promise<void> {
  const ahora = new Date();
  const dia = diaDe(ahora);
  const versiones = anotarVersion(versionesVistas({ leccion, pregunta }), version);
  const intento = { leccion, pregunta, acertada, versiones, id: idRecuerdo(leccion, pregunta), fecha: ahora.toISOString() };
  const cual: Pregunta = { tipo: 'practica', leccion, pregunta };
  const repaso = await guardarRespuesta({ intento }, idRepaso('practica', leccion, pregunta), dia, (r) => responder(r, cual, acertada ? 3 : 1, dia), sesion);
  if (memoria) {
    memoria = {
      ...memoria, intentos: cambiar(memoria.intentos, intento, (i) => i.id === intento.id),
      repasos: cambiar(memoria.repasos, repaso, (r) => r.id === repaso.id), actividad: contarEnMemoria(dia, { preguntas: 1, aciertos: acertada ? 1 : 0 }), ...(sesion && { sesiones: [sesion] }),
    };
  }
}

/** Punto guardado, si los datos ya están en memoria. */
export const lecturaEnMemoria = (leccion: string): { lectura: Lectura | undefined } | undefined =>
  memoria && { lectura: memoria.lecturas.find((l) => l.leccion === leccion) };

export async function guardarLectura(datos: Omit<Lectura, 'fecha'>): Promise<void> {
  const ahora = new Date();
  const dia = diaDe(ahora);
  const previa = lecturaEnMemoria(datos.leccion)?.lectura;
  const lectura = unirLectura(previa, { ...datos, fecha: ahora.toISOString(), ...(datos.terminada && { completada: dia }) });
  // Una lectura antigua no decía qué partes se leyeron: al abrirla se completan, pero no son de hoy.
  const partes = previa && !previa.vistos ? 0 : Math.max(0, (cuantasLeidas(lectura) ?? 0) - (cuantasLeidas(previa) ?? 0));
  // Primero en memoria: la parte siguiente se abre antes de que termine de guardarse.
  if (memoria) memoria = { ...memoria, lecturas: cambiar(memoria.lecturas, lectura, (l) => l.leccion === lectura.leccion), ...(partes > 0 && { actividad: contarEnMemoria(dia, { partes }) }) };
  await actualizar('lecturas', lectura.leccion, (guardada) => unirLectura(guardada, lectura));
  if (partes > 0) await contarPartes(dia, partes);
}

/** Guarda una respuesta de memoria y cuándo vuelve. Es repaso: no completa el tema. */
export async function guardarValoracion(leccion: string, pregunta: string, nota: Nota): Promise<void> {
  const ahora = new Date();
  const dia = diaDe(ahora);
  const recuerdo: Recuerdo = { id: idRecuerdo(leccion, pregunta), leccion, materia: MATERIA.id, recordada: nota > 1, fecha: ahora.toISOString() };
  const cual: Pregunta = { tipo: 'memoria', leccion, pregunta };
  const repaso = await guardarRespuesta({ recuerdo }, idRepaso('memoria', leccion, pregunta), dia, (r) => responder(r, cual, nota, dia));
  if (memoria) {
    memoria = {
      ...memoria, recuerdos: cambiar(memoria.recuerdos, recuerdo, (r) => r.id === recuerdo.id),
      repasos: cambiar(memoria.repasos, repaso, (r) => r.id === repaso.id), actividad: contarEnMemoria(dia, { preguntas: 1, aciertos: nota > 1 ? 1 : 0 }),
    };
  }
}

/** En cuántos días volvería una pregunta de memoria con cada nota. */
export const plazosDe = (leccion: string, pregunta: string): Record<Nota, number> =>
  plazos(memoria?.repasos.find((r) => r.id === idRepaso('memoria', leccion, pregunta)), { tipo: 'memoria', leccion, pregunta }, diaDe(new Date()));

/** Lo último leído, sin esperar a la base. */
export const estudioEnMemoria = (): Estudio | undefined => memoria && resumirEstudio(temario, memoria);
