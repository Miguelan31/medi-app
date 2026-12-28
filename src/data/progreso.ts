import { useEffect, useState } from 'preact/hooks';
import { guardar, leerAjuste, leerTodo } from './bd.ts';
import { leccionesDe } from './contenido.ts';
import type { Recuerdo } from './esquema.ts';
import { buscarMateria, MATERIAS, type Materia, type MateriaId } from './materias.ts';

export interface Avance {
  recordadas: number;
  total: number;
  /** De 0 a 100, o `undefined` si la materia todavía no tiene preguntas. */
  porcentaje: number | undefined;
}
export type Avances = Partial<Record<MateriaId, Avance>>;

/** Solo cuenta lo que se recordó en lecciones que siguen publicadas. */
export function calcularAvance(materia: MateriaId, recuerdos: Recuerdo[]): Avance {
  const lecciones = leccionesDe(materia);
  const ids = new Set(lecciones.map((l) => l.id));
  const total = lecciones.reduce((suma, l) => suma + l.preguntas, 0);
  const recordadas = Math.min(total, recuerdos.filter((r) => r.recordada && ids.has(r.leccion)).length);
  return { recordadas, total, porcentaje: total ? Math.round((recordadas / total) * 100) : undefined };
}

export function useAvances(): Avances {
  const [avances, setAvances] = useState<Avances>({});
  useEffect(() => {
    leerTodo()
      .then(({ recuerdos }) =>
        setAvances(Object.fromEntries(MATERIAS.map((m) => [m.id, calcularAvance(m.id, recuerdos)]))),
      )
      .catch(() => undefined); // Sin acceso a los datos, la app sigue sirviendo para leer.
  }, []);
  return avances;
}

const CLAVE_MATERIA = 'materia-actual';

export const recordarMateria = (id: MateriaId): Promise<void> =>
  guardar('ajustes', { clave: CLAVE_MATERIA, valor: id }).catch(() => undefined);

/** Última materia abierta. Es `undefined` mientras se lee, para no mostrar una y cambiarla. */
export function useMateriaActual(): Materia | undefined {
  const [materia, setMateria] = useState<Materia>();
  useEffect(() => {
    leerAjuste(CLAVE_MATERIA)
      .catch(() => undefined)
      .then((id) => setMateria(buscarMateria(id) ?? MATERIAS[0]));
  }, []);
  return materia;
}
