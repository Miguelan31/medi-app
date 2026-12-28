import { useEffect, useState } from 'preact/hooks';
import { idRecuerdo } from './avance.ts';
import { guardar, leer, leerTodo, type Datos } from './bd.ts';
import { temario, type FichaPublicada } from './contenido.ts';
import type { Lectura } from './esquema.ts';
import { CLAVE_NIVEL, resumirEstudio, type Estudio } from './estudio.ts';
import { MATERIA, type NivelId } from './materias.ts';

export type { Estudio } from './estudio.ts';

const VACIO: Datos = { recuerdos: [], ajustes: [], lecturas: [] };

/** Es `undefined` mientras se lee. Sin acceso a los datos, la app sigue sirviendo para leer. */
export function useEstudio(): Estudio | undefined {
  const [estudio, setEstudio] = useState<Estudio>();
  useEffect(() => {
    let activo = true;
    void leerTodo()
      .catch(() => VACIO)
      .then((datos) => activo && setEstudio(resumirEstudio(temario, datos)));
    return () => void (activo = false);
  }, []);
  return estudio;
}

export const recordarNivel = (nivel: NivelId): Promise<void> => guardar('ajustes', { clave: CLAVE_NIVEL, valor: nivel });

export const leerLectura = (leccion: string): Promise<Lectura | undefined> => leer('lecturas', leccion);

export const guardarLectura = (lectura: Omit<Lectura, 'fecha'>): Promise<void> =>
  guardar('lecturas', { ...lectura, fecha: new Date().toISOString() });

/**
 * Guarda una respuesta de memoria. Devuelve `true` solo si con ella se completa la lección por primera vez.
 */
export async function guardarRespuesta(ficha: FichaPublicada, pregunta: string, recordada: boolean): Promise<boolean> {
  const { id: leccion, publicada } = ficha;
  await guardar('recuerdos', {
    id: idRecuerdo(leccion, pregunta), leccion, materia: MATERIA.id, recordada, fecha: new Date().toISOString(),
  });
  const previa = await leerLectura(leccion);
  if (previa?.terminada) return false;
  const respuestas = await Promise.all(publicada.preguntas.map((p) => leer('recuerdos', idRecuerdo(leccion, p))));
  if (respuestas.includes(undefined)) return false;
  await guardarLectura({ leccion, seccion: previa?.seccion ?? 'preguntas', dentro: previa?.dentro ?? 0, terminada: true });
  return true;
}
