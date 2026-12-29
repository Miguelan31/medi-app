import { idRecuerdo, leccionesCompletadas, type Cuenta } from './avance.ts';
import type { Datos } from './bd.ts';
import { estaPublicada, type FichaLeccion, type FichaPublicada } from './ficha.ts';
import { leerEleccion, resumirPractica, type Eleccion, type ResumenPractica } from './practica.ts';
import type { ModuloId } from './modulos.ts';
import { porModulo } from './orden.ts';
import { esNivel, MATERIA, type NivelId } from './materias.ts';

/** Ajuste con el último nivel abierto. */
export const CLAVE_NIVEL = `nivel-${MATERIA.id}`;

/** Ajuste con la última elección en Práctica. */
export const CLAVE_PRACTICA = 'practica-eleccion';

/** Lo que propone Hoy, en orden de prioridad. */
export type Hoy =
  | { estado: 'continuar' | 'empezar'; leccion: FichaPublicada }
  | { estado: 'repasar'; leccion: FichaPublicada; preguntas: number }
  | { estado: 'al-dia' | 'sin-lecciones' };

/** Todo lo que las pantallas necesitan saber del progreso guardado. */
export interface Estudio {
  /** Último nivel abierto. */
  nivel: NivelId;
  /** Lecciones completadas sobre las previstas: es lo que vuelve dorado el dibujo. */
  completadas: (nivel: NivelId) => Cuenta;
  /** `en-curso`: se abrió y aún no se respondieron todas sus preguntas. */
  estadoLeccion: (leccion: FichaLeccion) => 'completada' | 'en-curso' | undefined;
  /** Preguntas recordadas sobre las disponibles. */
  recuerdo: Cuenta;
  recordadas: (leccion: FichaPublicada) => number;
  practicadas: FichaPublicada[];
  /** Ids de las preguntas de una lección cuya última respuesta fue "No la recordé". */
  pendientes: (leccion: FichaPublicada) => string[];
  practica: ResumenPractica & { eleccion: Eleccion | undefined };
  /** Preguntas por repasar en toda la app, incluidas las falladas en Práctica. */
  porRepasar: number;
  /** Módulos con algo publicado: lecciones completadas sobre las previstas y, aparte, aciertos en Práctica. */
  modulos: { modulo: ModuloId; completadas: Cuenta; aciertos: Cuenta }[];
  hoy: Hoy;
}

export function resumirEstudio(temario: FichaLeccion[], { recuerdos, ajustes, lecturas, intentos, sesiones }: Datos): Estudio {
  const guardado = ajustes.find((a) => a.clave === CLAVE_NIVEL)?.valor;
  const nivel = esNivel(guardado) ? guardado : 'basico';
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

  const practica = resumirPractica(temario, intentos, sesiones);

  const elegirHoy = (): Hoy => {
    if (publicadas.length === 0) return { estado: 'sin-lecciones' };
    const enCurso = abiertas.map((a) => publicadas.find((l) => l.id === a.leccion)).find((l) => l !== undefined);
    if (enCurso) return { estado: 'continuar', leccion: enCurso };
    const porRepasar = publicadas.find((l) => pendientes(l).length > 0);
    if (porRepasar) return { estado: 'repasar', leccion: porRepasar, preguntas: pendientes(porRepasar).length };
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
    recuerdo: { hechas: sumar(publicadas, recordadas), total: sumar(publicadas, (l) => l.publicada.preguntas.length) },
    recordadas,
    practicadas: publicadas.filter((l) => l.publicada.preguntas.some((p) => vistas.has(idRecuerdo(l.id, p)))),
    pendientes,
    practica: { ...practica, eleccion: leerEleccion(ajustes.find((a) => a.clave === CLAVE_PRACTICA)?.valor) },
    porRepasar: sumar(publicadas, (l) => pendientes(l).length) + practica.falladas.reduce((n, f) => n + f.preguntas.length, 0),
    modulos: porModulo(temario).filter((m) => m.lecciones.some(estaPublicada)).map(({ modulo, lecciones }) => {
      const cuentas = practica.aciertos.flatMap((n) => n.temas).filter((t) => t.ficha.modulo === modulo).map((t) => t.cuenta);
      const total = (campo: keyof Cuenta): number => cuentas.reduce((n, c) => n + c[campo], 0);
      return {
        modulo,
        completadas: { hechas: lecciones.filter((l) => completas.has(l.id)).length, total: lecciones.length },
        aciertos: { hechas: total('hechas'), total: total('total') },
      };
    }),
    hoy: elegirHoy(),
  };
}
