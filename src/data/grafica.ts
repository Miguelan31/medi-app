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

const CORTOS = { baja: 'baja', ascenso: 'sube', alta: 'alta', descenso: 'cae' } as const;
export const ESTADOS = { baja: 'Baja', ascenso: 'En ascenso', alta: 'Alta', descenso: 'En descenso' } as const;
export type Estado = keyof typeof ESTADOS;

/** Estado como se lee, en el género de la hormona. Sin respaldo no hay estado. */
export function textoEstado(serie: Serie, estado: Estado | undefined, corto = false): string {
  if (!estado) return corto ? 'sin dato' : 'sin dato en las fuentes consultadas';
  const texto = corto ? CORTOS[estado] : ESTADOS[estado].toLowerCase();
  return serie.masculino ? texto.replace(/a$/, 'o') : texto;
}

export interface Serie {
  id: string;
  nombre: string;
  /** De dónde viene, por ejemplo la glándula que la produce. Se lee en los detalles. */
  grupo: string;
  /** "Alto" y "Bajo" en lugar de "Alta" y "Baja". */
  masculino?: boolean;
  /** Color y trazo: del 1 al 4. */
  estilo: 1 | 2 | 3 | 4;
}

export interface Tramo {
  nombre: string;
  desde: number;
  hasta: number;
  /** En una comparación, la parte que cambia. */
  resalta?: true;
}

export interface Banda {
  /** Es de otro ciclo y solo sirve para comparar. */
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
  /** Dice si está a escala. Se lee en los detalles. */
  nota: string;
  /** No está a escala: se avisa junto al dibujo. */
  esquema?: true;
  /** Solo dos barras: la primera banda y la de referencia, con la frase del momento inicial. */
  comparar?: true;
  /** Valor de `x` en el borde derecho. */
  fin: number;
  /** Línea de tiempo: una fila por banda. */
  bandas: Banda[];
  curvas: Record<string, Trazado>;
  marca?: { x: number; nombre: string };
  momentos: Momento[];
}

export interface GraficaCurvas extends Comun {
  tipo: 'curvas';
  series: Serie[];
  /** Series que se ven al empezar, si el caso tiene varias. */
  visibles: string[];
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
  /** Valores para comparar con cada rango, con la frase que los explica. No son datos: son ejemplos elegidos. */
  ejemplos?: { pregunta: string; valores: { valor: number; frase: string }[] };
  /** Lo que se ve, si no hay ejemplos. */
  frase?: string;
  fraseRespaldo?: Respaldo[];
  nota: string;
}

export type Grafica = GraficaCurvas | GraficaRangos;
