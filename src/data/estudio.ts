import { idRecuerdo, leccionesCompletadas, type Cuenta } from './avance.ts';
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
  /** Lecciones completadas sobre las previstas: es lo que vuelve dorado el dibujo. */
  completadas: (materia: MateriaId, nivel: NivelId) => Cuenta;
  /** `en-curso`: se abrió y aún no se respondieron todas sus preguntas. */
  estadoLeccion: (leccion: FichaLeccion) => 'completada' | 'en-curso' | undefined;
  /** Preguntas recordadas sobre las disponibles de la materia. */
  recuerdo: (materia: MateriaId) => Cuenta;
  recordadas: (leccion: FichaPublicada) => number;
  practicadas: FichaPublicada[];
  /** Ids de las preguntas de una lección cuya última respuesta fue "No la recordé". */
  pendientes: (leccion: FichaPublicada) => string[];
  /** Preguntas por repasar en toda la app. */
  porRepasar: number;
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
  const completas = leccionesCompletadas(temario, lecturas, recuerdos);
  const nuevas = publicadas.filter((l) => !empezadas.has(l.id));
  const abiertas = lecturas.filter((l) => !completas.has(l.leccion)).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const pendientes = (l: FichaPublicada): string[] =>
    l.publicada.preguntas.filter((p) => falladas.has(idRecuerdo(l.id, p)));

  const recordadas = (l: FichaPublicada): number =>
    l.publicada.preguntas.filter((p) => sabidas.has(idRecuerdo(l.id, p))).length;
  const sumar = (lecciones: FichaPublicada[], contar: (l: FichaPublicada) => number): number =>
    lecciones.reduce((total, l) => total + contar(l), 0);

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
    completadas: (id, n) => {
      const previstas = temario.filter((l) => l.materia === id && l.nivel === n);
      return { hechas: previstas.filter((l) => completas.has(l.id)).length, total: previstas.length };
    },
    estadoLeccion: (l) => (completas.has(l.id) ? 'completada' : empezadas.has(l.id) ? 'en-curso' : undefined),
    recuerdo: (id) => {
      const suyas = publicadas.filter((l) => l.materia === id);
      return { hechas: sumar(suyas, recordadas), total: sumar(suyas, (l) => l.publicada.preguntas.length) };
    },
    recordadas,
    practicadas: publicadas.filter((l) => l.publicada.preguntas.some((p) => vistas.has(idRecuerdo(l.id, p)))),
    pendientes,
    porRepasar: sumar(publicadas, (l) => pendientes(l).length),
    hoy: elegirHoy(),
  };
}
