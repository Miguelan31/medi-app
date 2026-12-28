import { useEffect, useState } from 'preact/hooks';
import { calcularAvance, idRecuerdo } from './avance.ts';
import { guardar, leer, leerTodo, type Datos } from './bd.ts';
import { buscarLeccion, estaPublicada, leccionesDe, temario, type FichaPublicada } from './contenido.ts';
import type { Lectura } from './esquema.ts';
import { buscarMateria, esNivel, MATERIAS, type Materia, type MateriaId, type NivelId } from './materias.ts';

const CLAVE_MATERIA = 'materia-actual';
const claveNivel = (id: MateriaId): string => `nivel-${id}`;

/** Todo lo que las pantallas necesitan saber del progreso guardado. */
export interface Estudio {
  /** Última materia abierta. */
  materia: Materia;
  /** Último nivel abierto de una materia. */
  nivel: (materia: MateriaId) => NivelId;
  /** Parte recordada, de 0 a 1. Sin nivel, la materia completa. */
  avance: (materia: MateriaId, nivel?: NivelId) => number | undefined;
  recordadas: (leccion: FichaPublicada) => number;
  practicadas: FichaPublicada[];
  /** Lección empezada más reciente. */
  enCurso: FichaPublicada | undefined;
  /** Primera sin empezar, con preferencia por la materia y el nivel actuales. */
  siguiente: FichaPublicada | undefined;
}

export function resumirEstudio({ recuerdos, ajustes, lecturas }: Datos): Estudio {
  const valor = (clave: string): string | undefined => ajustes.find((a) => a.clave === clave)?.valor;
  const materia = buscarMateria(valor(CLAVE_MATERIA)) ?? MATERIAS[0];
  const nivel = (id: MateriaId): NivelId => {
    const guardado = valor(claveNivel(id));
    return esNivel(guardado) ? guardado : 'basico';
  };
  const sabidas = new Set(recuerdos.filter((r) => r.recordada).map((r) => r.id));
  const vistas = new Set(recuerdos.map((r) => r.id));
  const empezadas = new Set(lecturas.map((l) => l.leccion));
  const publicadas = temario.filter(estaPublicada);
  const nuevas = publicadas.filter((l) => !empezadas.has(l.id));
  const abiertas = lecturas.filter((l) => !l.terminada).sort((a, b) => b.fecha.localeCompare(a.fecha));
  return {
    materia,
    nivel,
    avance: (id, n) => calcularAvance(leccionesDe(id, n), recuerdos),
    recordadas: (l) => l.publicada.preguntas.filter((p) => sabidas.has(idRecuerdo(l.id, p))).length,
    practicadas: publicadas.filter((l) => l.publicada.preguntas.some((p) => vistas.has(idRecuerdo(l.id, p)))),
    enCurso: abiertas.map((l) => buscarLeccion(l.leccion)).find((l) => l !== undefined),
    siguiente:
      nuevas.find((l) => l.materia === materia.id && l.nivel === nivel(materia.id)) ??
      nuevas.find((l) => l.materia === materia.id) ??
      nuevas[0],
  };
}

const VACIO: Datos = { recuerdos: [], ajustes: [], lecturas: [] };

/** Es `undefined` mientras se lee. Sin acceso a los datos, la app sigue sirviendo para leer. */
export function useEstudio(): Estudio | undefined {
  const [estudio, setEstudio] = useState<Estudio>();
  useEffect(() => {
    let activo = true;
    void leerTodo()
      .catch(() => VACIO)
      .then((datos) => activo && setEstudio(resumirEstudio(datos)));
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
