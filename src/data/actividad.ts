import { diaDe, sumarDias, type Dia } from './dia.ts';
import type { Actividad, Intento, Lectura, Recuerdo } from './esquema.ts';

export const sumar = (previa: Actividad | undefined, dia: Dia, mas: Partial<Omit<Actividad, 'dia'>>): Actividad => ({
  dia,
  preguntas: (previa?.preguntas ?? 0) + (mas.preguntas ?? 0),
  aciertos: (previa?.aciertos ?? 0) + (mas.aciertos ?? 0),
  partes: (previa?.partes ?? 0) + (mas.partes ?? 0),
});

const momento = (fecha: string): Dia | undefined => {
  const d = new Date(fecha);
  return Number.isNaN(d.getTime()) ? undefined : diaDe(d);
};

/**
 * Lo que se puede saber de antes de contar por día: la última respuesta a cada pregunta y el día en que se completó cada tema.
 * La usan la migración 5 y las copias anteriores; repetirla da las mismas filas.
 */
export function reconstruir(recuerdos: Recuerdo[], intentos: Intento[], lecturas: Lectura[]): { actividad: Actividad[]; lecturas: Lectura[] } {
  const dias = new Map<Dia, Actividad>();
  for (const { fecha, bien } of [...recuerdos.map((r) => ({ fecha: r.fecha, bien: r.recordada })), ...intentos.map((i) => ({ fecha: i.fecha, bien: i.acertada }))]) {
    const dia = momento(fecha);
    if (dia) dias.set(dia, sumar(dias.get(dia), dia, { preguntas: 1, aciertos: bien ? 1 : 0 }));
  }
  return {
    actividad: [...dias.values()].sort((a, b) => a.dia.localeCompare(b.dia)),
    lecturas: lecturas.flatMap((l) => {
      const completada = l.terminada && !l.completada ? momento(l.fecha) : undefined;
      return completada ? [{ ...l, completada }] : [];
    }),
  };
}

export interface Semana {
  /** Siete días, del más antiguo a hoy. */
  dias: { dia: Dia; preguntas: number }[];
  preguntas: number;
  aciertos: number;
  partes: number;
  /** Días en que se respondió o se leyó algo. */
  estudiados: number;
  /** Preguntas de los siete días anteriores. */
  previa: number;
}

export function resumirSemana(actividad: Actividad[], hoy: Dia): Semana {
  const de = (dia: Dia): Actividad => actividad.find((a) => a.dia === dia) ?? { dia, preguntas: 0, aciertos: 0, partes: 0 };
  const rango = (desde: number): Actividad[] => Array.from({ length: 7 }, (_, i) => de(sumarDias(hoy, desde + i)));
  const esta = rango(-6);
  const total = (filas: Actividad[], campo: 'preguntas' | 'aciertos' | 'partes'): number => filas.reduce((n, a) => n + a[campo], 0);
  return {
    dias: esta.map(({ dia, preguntas }) => ({ dia, preguntas })),
    preguntas: total(esta, 'preguntas'), aciertos: total(esta, 'aciertos'), partes: total(esta, 'partes'),
    estudiados: esta.filter((a) => a.preguntas + a.partes > 0).length,
    previa: total(rango(-13), 'preguntas'),
  };
}
