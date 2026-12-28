import { calcularAvance, idRecuerdo } from './avance.ts';
import type { Datos } from './bd.ts';
import { estaPublicada, type FichaLeccion, type FichaPublicada } from './ficha.ts';
import { buscarMateria, esNivel, MATERIAS, type Materia, type MateriaId, type NivelId } from './materias.ts';

export const CLAVE_MATERIA = 'materia-actual';
export const claveNivel = (id: MateriaId): string => `nivel-${id}`;

/** Lo que propone Hoy, en orden de prioridad. */
export type Hoy =
  | { estado: 'continuar' | 'empezar'; leccion: FichaPublicada }
  | { estado: 'repasar'; leccion: FichaPublicada; preguntas: number }
  | { estado: 'al-dia' | 'sin-lecciones' };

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
  /** Ids de las preguntas de una lección cuya última respuesta fue "No la recordé". */
  pendientes: (leccion: FichaPublicada) => string[];
  hoy: Hoy;
}

export function resumirEstudio(temario: FichaLeccion[], { recuerdos, ajustes, lecturas }: Datos): Estudio {
  const valor = (clave: string): string | undefined => ajustes.find((a) => a.clave === clave)?.valor;
  const materia = buscarMateria(valor(CLAVE_MATERIA)) ?? MATERIAS[0];
  const nivel = (id: MateriaId): NivelId => {
    const guardado = valor(claveNivel(id));
    return esNivel(guardado) ? guardado : 'basico';
  };
  const sabidas = new Set(recuerdos.filter((r) => r.recordada).map((r) => r.id));
  const falladas = new Set(recuerdos.filter((r) => !r.recordada).map((r) => r.id));
  const vistas = new Set(recuerdos.map((r) => r.id));
  const empezadas = new Set(lecturas.map((l) => l.leccion));
  const publicadas = temario.filter(estaPublicada);
  const nuevas = publicadas.filter((l) => !empezadas.has(l.id));
  const abiertas = lecturas.filter((l) => !l.terminada).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const pendientes = (l: FichaPublicada): string[] =>
    l.publicada.preguntas.filter((p) => falladas.has(idRecuerdo(l.id, p)));

  const elegirHoy = (): Hoy => {
    if (publicadas.length === 0) return { estado: 'sin-lecciones' };
    const enCurso = abiertas.map((a) => publicadas.find((l) => l.id === a.leccion)).find((l) => l !== undefined);
    if (enCurso) return { estado: 'continuar', leccion: enCurso };
    const porRepasar = publicadas.find((l) => pendientes(l).length > 0);
    if (porRepasar) return { estado: 'repasar', leccion: porRepasar, preguntas: pendientes(porRepasar).length };
    const siguiente =
      nuevas.find((l) => l.materia === materia.id && l.nivel === nivel(materia.id)) ??
      nuevas.find((l) => l.materia === materia.id) ??
      nuevas[0];
    return siguiente ? { estado: 'empezar', leccion: siguiente } : { estado: 'al-dia' };
  };

  return {
    materia,
    nivel,
    avance: (id, n) => calcularAvance(temario.filter((l) => l.materia === id && (!n || l.nivel === n)), recuerdos),
    recordadas: (l) => l.publicada.preguntas.filter((p) => sabidas.has(idRecuerdo(l.id, p))).length,
    practicadas: publicadas.filter((l) => l.publicada.preguntas.some((p) => vistas.has(idRecuerdo(l.id, p)))),
    pendientes,
    hoy: elegirHoy(),
  };
}
