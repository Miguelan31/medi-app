import { createEmptyCard, fsrs, State, type Card, type Grade } from 'ts-fsrs';
import { diaDe, diasEntre, fechaDe, sumarDias, type Dia } from './dia.ts';
import type { Intento, Recuerdo, Repaso } from './esquema.ts';
import { RETIRADAS } from './materias.ts';

/** 1 Otra vez, 2 Difícil, 3 Bien, 4 Fácil. Son los valores de `Rating` en ts-fsrs. */
export type Nota = 1 | 2 | 3 | 4;
export type Tipo = Repaso['tipo'];
export const NOTAS = [[1, 'Otra vez'], [2, 'Difícil'], [3, 'Bien'], [4, 'Fácil']] as const satisfies readonly (readonly [Nota, string])[];

/** Días. ts-fsrs separa las notas entre sí y puede pasarse por uno o dos: por eso se limita también al guardar. */
const PLAZO_MAXIMO = 180;

/** Sin pasos de minutos ni azar: se cuenta en días y el mismo repaso da siempre la misma fecha. */
const motor = fsrs({ enable_short_term: false, enable_fuzz: false, maximum_interval: PLAZO_MAXIMO });

/** Incluye el tipo: una pregunta de memoria y una de Práctica con el mismo id no chocan. */
export const idRepaso = (tipo: Tipo, leccion: string, pregunta: string): string => `${tipo}/${leccion}/${pregunta}`;

const tarjeta = (r: Repaso): Card => ({
  ...createEmptyCard(fechaDe(r.ultimo)),
  due: fechaDe(r.vence), stability: r.estabilidad, difficulty: r.dificultad, reps: r.veces, lapses: r.fallos,
  state: State.Review, scheduled_days: diasEntre(r.ultimo, r.vence), last_review: fechaDe(r.ultimo),
});

/** Probabilidad de recordarla hoy, de 0 a 1. */
export const retencion = (r: Repaso, hoy: Dia): number => motor.get_retrievability(tarjeta(r), fechaDe(hoy < r.ultimo ? r.ultimo : hoy), false);

/** Ya se respondió hoy. Al viajar hacia el oeste, "hoy" puede ser el día anterior al guardado. */
const yaHoy = (r: Repaso, hoy: Dia): boolean => [0, -1].includes(diasEntre(r.ultimo, hoy));

export type Pregunta = Pick<Repaso, 'tipo' | 'leccion' | 'pregunta'>;

/** Cómo queda una pregunta después de responderla. */
export function responder(previo: Repaso | undefined, cual: Pregunta, nota: Nota, hoy: Dia): Repaso {
  if (previo && yaHoy(previo, hoy)) {
    // Acertarla otra vez el mismo día no cambia su fecha; volver a fallarla, tampoco: ya vuelve mañana.
    if (nota > 1 || previo.nota === 1) return { ...previo, nota, vence: nota === 1 ? sumarDias(hoy, 1) : previo.vence };
  }
  // Si el reloj estuvo adelantado, el último repaso puede quedar en el futuro: se cuenta como de hoy.
  const base = previo && previo.ultimo > hoy ? { ...previo, ultimo: hoy } : previo;
  const { card } = motor.next(base ? tarjeta(base) : createEmptyCard(fechaDe(hoy)), fechaDe(hoy), nota as Grade);
  return {
    id: idRepaso(cual.tipo, cual.leccion, cual.pregunta), tipo: cual.tipo, leccion: cual.leccion, pregunta: cual.pregunta,
    // "Otra vez" siempre vuelve al día siguiente, por bien que se supiera antes.
    vence: sumarDias(hoy, nota === 1 ? 1 : Math.min(PLAZO_MAXIMO, Math.max(1, card.scheduled_days))),
    ultimo: hoy,
    // Cuenta para el tope del día si tocaba. Fallarla después, el mismo día, no la cuenta dos veces.
    tocaba: previo !== undefined && (previo.vence <= hoy || (yaHoy(previo, hoy) && previo.tocaba)),
    nota, estabilidad: card.stability, dificultad: card.difficulty, veces: (previo?.veces ?? 0) + 1, fallos: (previo?.fallos ?? 0) + (nota === 1 ? 1 : 0),
  };
}

/** En cuántos días volvería con cada nota. */
export const plazos = (previo: Repaso | undefined, cual: Pregunta, hoy: Dia): Record<Nota, number> => {
  const dias = (n: Nota): number => Math.max(1, diasEntre(hoy, responder(previo, cual, n, hoy).vence));
  return { 1: dias(1), 2: dias(2), 3: dias(3), 4: dias(4) };
};

export function cuando(dias: number): string {
  if (dias <= 1) return 'mañana';
  return dias < 60 ? `en ${dias} días` : `en ${Math.round(dias / 30)} meses`;
}

/**
 * Estado inicial de lo respondido antes de que existiera el repaso: lo recordado o acertado cuenta como "Bien" en su fecha y lo
 * fallado como "Otra vez". La usan la migración 4 y las copias anteriores; repetirla da las mismas filas.
 */
export function convertir(recuerdos: Recuerdo[], intentos: Intento[]): Repaso[] {
  const fila = (cual: Pregunta, bien: boolean, fecha: string): Repaso[] => {
    const momento = new Date(fecha);
    return Number.isNaN(momento.getTime()) ? [] : [responder(undefined, cual, bien ? 3 : 1, diaDe(momento))];
  };
  return [
    ...recuerdos.filter((r) => !RETIRADAS.includes(r.materia))
      .flatMap((r) => fila({ tipo: 'memoria', leccion: r.leccion, pregunta: r.id.slice(r.leccion.length + 1) }, r.recordada, r.fecha)),
    ...intentos.flatMap((i) => fila({ tipo: 'practica', leccion: i.leccion, pregunta: i.pregunta }, i.acertada, i.fecha)),
  ];
}
