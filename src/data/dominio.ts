import type { Dia } from './dia.ts';
import type { Repaso } from './esquema.ts';

/** Una pregunta que se recordaría tantos días como estos ya se domina. */
const DIAS_DOMINIO = 21;

/** Cómo va una pregunta ya respondida. */
export type Estado = 'fallada' | 'toca' | 'bien' | 'dominada';

export function estadoDe(r: Repaso, hoy: Dia): Estado {
  if (r.nota === 1) return 'fallada';
  if (r.vence <= hoy) return 'toca';
  return r.estabilidad >= DIAS_DOMINIO ? 'dominada' : 'bien';
}

/** Cómo va un tema, en una frase. El orden es el de la lista: primero lo que más ayuda necesita. */
export const FRASES = {
  cuesta: { texto: 'Te cuesta', explica: 'Fallas varias. Vuelve a leer esa parte.' },
  toca: { texto: 'Toca repasarlo', explica: 'Ya es momento de recordarlo.' },
  bien: { texto: 'Vas bien', explica: 'Aciertas la mayoría, pero aún es reciente.' },
  domina: { texto: 'Lo dominas', explica: 'Aciertas casi siempre y lo recuerdas por semanas.' },
} as const;
export type Frase = keyof typeof FRASES;
export const ORDEN_FRASES = Object.keys(FRASES) as Frase[];

export function fraseDe(filas: Repaso[], hoy: Dia): Frase {
  const estados = filas.map((r) => estadoDe(r, hoy));
  const cuantas = (...cuales: Estado[]): number => estados.filter((e) => cuales.includes(e)).length;
  const total = estados.length;
  const acertadas = total - cuantas('fallada');
  // Con una sola fallada todavía no se puede decir que cueste.
  if (total - acertadas >= 2 && acertadas / total < 0.7) return 'cuesta';
  if (cuantas('toca', 'fallada') >= Math.max(1, total / 4)) return 'toca';
  return acertadas / total >= 0.85 && cuantas('dominada') / total >= 0.5 ? 'domina' : 'bien';
}

export interface Memoria { dominadas: number; bien: number; reforzar: number }

export function resumirMemoria(filas: Repaso[], hoy: Dia): Memoria {
  const estados = filas.map((r) => estadoDe(r, hoy));
  const cuantas = (e: Estado): number => estados.filter((x) => x === e).length;
  return { dominadas: cuantas('dominada'), bien: cuantas('bien'), reforzar: cuantas('fallada') + cuantas('toca') };
}
