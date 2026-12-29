/** El día de estudio cambia a esta hora del dispositivo: estudiar pasada la medianoche cuenta como el mismo día. */
const CAMBIO = 4;
const MS_DIA = 86_400_000;

/** Día del calendario, `AAAA-MM-DD`. Al ser texto no cambia si se viaja a otra zona horaria. */
export type Dia = string;

const dos = (n: number): string => String(n).padStart(2, '0');

/** Día de estudio de un momento, según la hora del dispositivo. */
export function diaDe(momento: Date): Dia {
  const d = new Date(momento.getFullYear(), momento.getMonth(), momento.getDate() - (momento.getHours() < CAMBIO ? 1 : 0));
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

/** Mediodía UTC de ese día: así todas las cuentas salen en días enteros, también con el horario de verano. */
export const fechaDe = (dia: Dia): Date => new Date(`${dia}T12:00:00Z`);

export const sumarDias = (dia: Dia, dias: number): Dia => new Date(fechaDe(dia).getTime() + dias * MS_DIA).toISOString().slice(0, 10);

export const diasEntre = (desde: Dia, hasta: Dia): number => Math.round((fechaDe(hasta).getTime() - fechaDe(desde).getTime()) / MS_DIA);

export const esDia = (v: unknown): v is Dia =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(fechaDe(v).getTime()) && sumarDias(v, 0) === v;
