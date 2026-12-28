/** Datos de las gráficas de una lección (`graficas.json`). No contienen nada sobre su apariencia. */
export interface Respaldo {
  /** Id del registro de fuentes. */
  fuente: string;
  /** Apartado exacto de la fuente, con su título original. */
  seccion: string;
}

interface Comun {
  /** Dice la conclusión, no el tema. */
  titulo: string;
  leer: string;
  practica: string;
  practicaRespaldo: Respaldo[];
}

export const ESTADOS = { baja: 'Baja', ascenso: 'En ascenso', alta: 'Alta', descenso: 'En descenso' } as const;
export type Estado = keyof typeof ESTADOS;

export interface Serie {
  id: string;
  nombre: string;
  /** Panel donde se dibuja, por ejemplo la glándula que la produce. */
  panel: string;
  /** "Alto" y "Bajo" en lugar de "Alta" y "Baja". */
  masculino?: boolean;
  /** Color y trazo: del 1 al 4. */
  estilo: 1 | 2 | 3 | 4;
}

export interface Tramo {
  nombre: string;
  desde: number;
  hasta: number;
  tono: 1 | 2 | 3;
}

export interface Banda {
  /** Es de otro ciclo y solo sirve para comparar. Va al final. */
  referencia?: true;
  titulo: string;
  tramos: Tramo[];
  respaldo: Respaldo[];
}

export interface Momento {
  x: number;
  nombre: string;
  frase: string;
  respaldo: Respaldo[];
  /** Solo las series con respaldo en ese momento. */
  estados: Record<string, { estado: Estado; respaldo: Respaldo[] }>;
}

export interface Trazado {
  /** Puntos `[x, nivel]`, con nivel de 0 a 1. */
  puntos: [number, number][];
  etiqueta: { x: number; nivel: number; ancla: 'start' | 'middle' | 'end' };
}

export interface Caso {
  /** Textos propios, si los generales no describen este caso. */
  titulo?: string;
  leer?: string;
  practica?: string;
  practicaRespaldo?: Respaldo[];
  /** Nombre del momento en que se abre. Sin él, el primero. */
  inicio?: string;
  id: string;
  nombre: string;
  /** Dice si está a escala. */
  nota: string;
  /** Valor de `x` en el borde derecho. */
  fin: number;
  /** Bandas sobre las curvas y debajo de ellas. */
  arriba: Banda[];
  abajo: Banda[];
  curvas: Record<string, Trazado>;
  marca?: { x: number; nombre: string };
  momentos: Momento[];
}

export interface GraficaCurvas extends Comun {
  tipo: 'curvas';
  series: Serie[];
  casos: Caso[];
}

export interface Rango {
  id: string;
  nombre: string;
  desde: number;
  hasta: number;
  /** Valor central, si la fuente lo da. */
  promedio?: number;
  detalle: string;
  respaldo: Respaldo[];
}

export interface GraficaRangos extends Comun {
  tipo: 'rangos';
  unidad: string;
  /** Extremos y marcas del eje. */
  eje: { desde: number; hasta: number; marcas: number[] };
  rangos: Rango[];
  /** Valores para comparar con cada rango. No son datos: son ejemplos elegidos. */
  ejemplos?: { valores: number[]; pregunta: string; dentro: string; menor: string; mayor: string };
  nota: string;
}

export type Grafica = GraficaCurvas | GraficaRangos;
