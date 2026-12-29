import type { Cuenta } from './avance.ts';
import { diasEntre, type Dia } from './dia.ts';
import type { Repaso } from './esquema.ts';
import { estaPublicada, type FichaLeccion, type FichaPublicada } from './ficha.ts';
import { retencion } from './repaso.ts';

/** Ajuste con el tope de repasos al día. */
export const CLAVE_TOPE = 'repaso-tope';
export const TOPES = [10, 20, 30, 50] as const;
const TOPE = 20;
/** Minutos aproximados por pregunta. */
const MINUTOS = { memoria: 0.5, practica: 1 } as const;
/** Días que mira Progreso hacia adelante. */
const PROXIMOS = 7;

export interface Agenda {
  tope: number;
  /** Lo que queda por repasar hoy, ya con el tope y en el orden en que se muestra. */
  cola: Repaso[];
  minutos: number;
  /** A cuántas más les toca, pero pasan a los días siguientes. */
  resto: number;
  /** Repasos de los próximos 7 días, desde mañana y sin pasar del tope de cada día. */
  proximos: number;
  /** Solo los temas con alguna pregunta respondida. */
  temas: { ficha: FichaPublicada; recuerda: Cuenta; porRepasar: number }[];
}

export const leerTope = (valor: string | undefined): number => TOPES.find((t) => String(t) === valor) ?? TOPE;

/** Evita, si se puede, dos preguntas seguidas del mismo tema. Lo demás conserva su orden. */
function mezclarTemas(filas: Repaso[]): Repaso[] {
  const quedan = [...filas];
  const orden: Repaso[] = [];
  while (quedan.length) {
    const otra = quedan.findIndex((r) => r.leccion !== orden.at(-1)?.leccion);
    orden.push(...quedan.splice(Math.max(0, otra), 1));
  }
  return orden;
}

/** Primero lo que está más cerca de olvidarse. Con la misma probabilidad se turnan los temas. */
function porUrgencia(filas: Repaso[], hoy: Dia): Repaso[] {
  const porTema = new Map<string, number>();
  return filas
    .map((r) => ({ r, p: Math.round(retencion(r, hoy) * 100) }))
    .sort((a, b) => a.p - b.p || a.r.id.localeCompare(b.r.id))
    .map(({ r, p }) => {
      const turno = porTema.get(`${p}/${r.leccion}`) ?? 0;
      porTema.set(`${p}/${r.leccion}`, turno + 1);
      return { r, p, turno };
    })
    .sort((a, b) => a.p - b.p || a.turno - b.turno)
    .map(({ r }) => r);
}

export function resumirRepasos(temario: FichaLeccion[], repasos: Repaso[], tope: number, hoy: Dia): Agenda {
  const publicadas = temario.filter(estaPublicada);
  const fichas = new Map(publicadas.map((l) => [l.id, l]));
  // Una pregunta que ya no está en el contenido no se muestra ni se cuenta. Su fila se conserva por si vuelve.
  const vigentes = repasos.filter((r) => {
    const ficha = fichas.get(r.leccion);
    return (r.tipo === 'memoria' ? ficha?.publicada.preguntas : ficha?.practica?.preguntas)?.includes(r.pregunta) === true;
  });
  const vencidas = vigentes.filter((r) => r.vence <= hoy);
  const hechos = vigentes.filter((r) => r.ultimo === hoy && r.tocaba).length;
  const cola = mezclarTemas(porUrgencia(vencidas, hoy).slice(0, Math.max(0, tope - hechos)));
  const cercanas = vigentes.filter((r) => diasEntre(hoy, r.vence) <= PROXIMOS).length - cola.length;
  return {
    tope,
    cola,
    minutos: Math.max(1, Math.round(cola.reduce((n, r) => n + MINUTOS[r.tipo], 0))),
    resto: vencidas.length - cola.length,
    proximos: Math.min(cercanas, tope * PROXIMOS),
    temas: publicadas.flatMap((ficha) => {
      const suyas = vigentes.filter((r) => r.leccion === ficha.id);
      if (!suyas.length) return [];
      const recuerda = { hechas: suyas.filter((r) => r.nota > 1).length, total: suyas.length };
      return [{ ficha, recuerda, porRepasar: suyas.filter((r) => r.vence <= hoy).length }];
    }),
  };
}
