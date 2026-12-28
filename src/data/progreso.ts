import { useEffect, useState } from 'preact/hooks';
import { idRecuerdo } from './avance.ts';
import { guardar, leer, leerTodo, type Datos } from './bd.ts';
import { temario, type FichaPublicada } from './contenido.ts';
import type { Lectura } from './esquema.ts';
import { CLAVE_MATERIA, claveNivel, resumirEstudio, type Estudio } from './estudio.ts';
import type { MateriaId, NivelId } from './materias.ts';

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

export async function recordarNivel(materia: MateriaId, nivel: NivelId): Promise<void> {
  await guardar('ajustes', { clave: CLAVE_MATERIA, valor: materia });
  await guardar('ajustes', { clave: claveNivel(materia), valor: nivel });
}

export const leerLectura = (leccion: string): Promise<Lectura | undefined> => leer('lecturas', leccion);

export const guardarLectura = (lectura: Omit<Lectura, 'fecha'>): Promise<void> =>
  guardar('lecturas', { ...lectura, fecha: new Date().toISOString() });

export const guardarRespuesta = (leccion: FichaPublicada, pregunta: string, recordada: boolean): Promise<void> =>
  guardar('recuerdos', {
    id: idRecuerdo(leccion.id, pregunta),
    leccion: leccion.id,
    materia: leccion.materia,
    recordada,
    fecha: new Date().toISOString(),
  });

/** Se llama al responder todas las preguntas: la lección deja de aparecer como empezada. */
export async function marcarTerminada(leccion: string): Promise<void> {
  const previa = await leerLectura(leccion);
  await guardarLectura({ leccion, seccion: previa?.seccion ?? 'preguntas', dentro: previa?.dentro ?? 0, terminada: true });
}
