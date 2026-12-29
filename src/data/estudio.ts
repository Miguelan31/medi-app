import { resumirSemana, type Semana } from './actividad.ts';
import { idRecuerdo, leccionesCompletadas, type Cuenta } from './avance.ts';
import { CLAVE_TOPE, leerTope, resumirRepasos, type Agenda } from './agenda.ts';
import type { Datos } from './bd.ts';
import { diaDe, type Dia } from './dia.ts';
import { estaPublicada, type FichaLeccion, type FichaPublicada } from './ficha.ts';
import { leerEleccion, resumirPractica, type Eleccion, type ResumenPractica } from './practica.ts';
import { cuantasLeidas } from './partes.ts';
import type { ModuloId } from './modulos.ts';
import { porModulo } from './orden.ts';
import { esNivel, MATERIA, type NivelId } from './materias.ts';

/** Ajuste con el último nivel abierto. */
export const CLAVE_NIVEL = `nivel-${MATERIA.id}`;

/** Ajuste con la última elección en Práctica. */
export const CLAVE_PRACTICA = 'practica-eleccion';

/** Lo que propone Hoy, en orden de prioridad. */
export type Hoy =
  | { estado: 'repasar'; repasos: number; minutos: number }
  | { estado: 'continuar' | 'empezar'; leccion: FichaPublicada }
  | { estado: 'al-dia' | 'sin-lecciones' };

/** Por dónde seguir en un nivel. */
export type Seguir =
  | { estado: 'continuar' | 'empezar'; leccion: FichaPublicada }
  | { estado: 'completo' | 'al-dia' | 'vacio' };

/** Todo lo que las pantallas necesitan saber del progreso guardado. */
export interface Estudio {
  /** Último nivel abierto. */
  nivel: NivelId;
  /** Lecciones completadas sobre las previstas: es lo que vuelve dorado el dibujo. */
  completadas: (nivel: NivelId) => Cuenta;
  /** `en-curso`: se abrió y aún no se leyó hasta el 100 %. */
  estadoLeccion: (leccion: FichaLeccion) => 'completada' | 'en-curso' | undefined;
  /** Partes leídas de un tema en curso. `undefined` si se empezó antes de que se guardaran. */
  leidas: (leccion: FichaPublicada) => number | undefined;
  /** Lo último que se estaba leyendo en ese nivel o, si no hay nada a medias, el primer tema sin empezar. */
  seguir: (nivel: NivelId) => Seguir;
  /** Preguntas de memoria cuya última respuesta fue correcta. */
  recordadas: (leccion: FichaPublicada) => number;
  repasos: Agenda;
  practica: ResumenPractica & { eleccion: Eleccion | undefined };
  /** Módulos con algo publicado: temas completados sobre los publicados, como en el Temario. */
  modulos: { modulo: ModuloId; completadas: Cuenta }[];
  semana: Semana;
  /** Temas completados y su día, del primero al último. */
  logros: { ficha: FichaLeccion; dia: Dia }[];
  hoy: Hoy;
}

export function resumirEstudio(temario: FichaLeccion[], { recuerdos, ajustes, lecturas, intentos, sesiones, repasos, actividad }: Datos, ahora = new Date()): Estudio {
  const ajuste = (clave: string): string | undefined => ajustes.find((a) => a.clave === clave)?.valor;
  const guardado = ajuste(CLAVE_NIVEL);
  const nivel = esNivel(guardado) ? guardado : 'basico';
  const sabidas = new Set(recuerdos.filter((r) => r.recordada).map((r) => r.id));
  const empezadas = new Set(lecturas.map((l) => l.leccion));
  const publicadas = temario.filter(estaPublicada);
  const completas = leccionesCompletadas(temario, lecturas);
  const nuevas = publicadas.filter((l) => !empezadas.has(l.id));
  const abiertas = lecturas.filter((l) => !completas.has(l.leccion)).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const agenda = resumirRepasos(temario, repasos, leerTope(ajuste(CLAVE_TOPE)), diaDe(ahora));

  const recordadas = (l: FichaPublicada): number =>
    l.publicada.preguntas.filter((p) => sabidas.has(idRecuerdo(l.id, p))).length;

  const practica = resumirPractica(temario, intentos, sesiones);

  const enCursoDe = (fichas: FichaPublicada[]): FichaPublicada | undefined =>
    abiertas.map((a) => fichas.find((l) => l.id === a.leccion)).find((l) => l !== undefined);

  const seguir = (n: NivelId): Seguir => {
    const suyas = publicadas.filter((l) => l.nivel === n);
    const enCurso = enCursoDe(suyas);
    if (enCurso) return { estado: 'continuar', leccion: enCurso };
    const nueva = nuevas.find((l) => l.nivel === n);
    if (nueva) return { estado: 'empezar', leccion: nueva };
    if (!suyas.length) return { estado: 'vacio' };
    return { estado: suyas.length === temario.filter((l) => l.nivel === n).length ? 'completo' : 'al-dia' };
  };

  const elegirHoy = (): Hoy => {
    if (publicadas.length === 0) return { estado: 'sin-lecciones' };
    if (agenda.cola.length) return { estado: 'repasar', repasos: agenda.cola.length, minutos: agenda.minutos };
    const enCurso = enCursoDe(publicadas);
    if (enCurso) return { estado: 'continuar', leccion: enCurso };
    const siguiente = nuevas.find((l) => l.nivel === nivel) ?? nuevas[0];
    return siguiente ? { estado: 'empezar', leccion: siguiente } : { estado: 'al-dia' };
  };

  return {
    nivel,
    completadas: (n) => {
      const previstas = temario.filter((l) => l.nivel === n);
      return { hechas: previstas.filter((l) => completas.has(l.id)).length, total: previstas.length };
    },
    estadoLeccion: (l) => (completas.has(l.id) ? 'completada' : empezadas.has(l.id) ? 'en-curso' : undefined),
    leidas: (l) => cuantasLeidas(lecturas.find((x) => x.leccion === l.id)),
    seguir,
    recordadas,
    repasos: agenda,
    practica: { ...practica, eleccion: leerEleccion(ajuste(CLAVE_PRACTICA)) },
    modulos: porModulo(temario).filter((m) => m.lecciones.some(estaPublicada)).map(({ modulo, lecciones }) => ({
      modulo, completadas: { hechas: lecciones.filter((l) => completas.has(l.id)).length, total: lecciones.filter(estaPublicada).length },
    })),
    semana: resumirSemana(actividad, diaDe(ahora)),
    logros: lecturas.flatMap((l) => {
      const ficha = temario.find((t) => t.id === l.leccion);
      return ficha && l.completada ? [{ ficha, dia: l.completada }] : [];
    }).sort((a, b) => a.dia.localeCompare(b.dia)),
    hoy: elegirHoy(),
  };
}
