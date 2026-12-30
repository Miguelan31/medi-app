import type { GraficaExplorar } from './explorar.ts';

/** Datos de las gráficas de una lección (`graficas.json`). No contienen nada sobre su apariencia. */
export interface Respaldo {
  /** Id del registro de fuentes. */
  fuente: string;
  /** Apartado exacto de la fuente, con su título original. En las gráficas para explorar puede faltar si esa misma parte del texto ya cita la fuente. */
  seccion?: string;
}

export interface Comun {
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
  /** Cómo se nombra este criterio dentro de una frase: "FIGO", "otros textos". Con `ejemplos`, obligatorio. */
  quien?: string;
  /** Cómo llama a lo que queda por debajo y por encima. Con `ejemplos`, obligatorio. */
  fuera?: [menor: string, mayor: string];
  respaldo: Respaldo[];
}

export interface GraficaRangos extends Comun {
  tipo: 'rangos';
  unidad: string;
  /** Extremos y marcas del eje. */
  eje: { desde: number; hasta: number; marcas: number[] };
  rangos: Rango[];
  /** Se puede elegir un valor y ver cómo lo llama cada rango. `valores` son atajos: ejemplos elegidos, no datos. */
  ejemplos?: { pregunta: string; que: string; valores: number[] };
  /** Lo que se ve, si no hay ejemplos. */
  frase?: string;
  fraseRespaldo?: Respaldo[];
  nota: string;
}

/** Cómo llama un rango a un valor. */
export const nombreEn = (r: Rango, valor: number): string => (valor < r.desde ? r.fuera?.[0] : valor > r.hasta ? r.fuera?.[1] : undefined) ?? 'Normal';

/** Lo que se ve con ese valor, en una frase. */
export function fraseDeValor({ rangos, unidad, ejemplos }: GraficaRangos, valor: number): string {
  const nombres = rangos.map((r) => nombreEn(r, valor).toLowerCase());
  const inicio = `Con ${valor} ${unidad}, ${ejemplos?.que ?? ''} es`;
  if (new Set(nombres).size === 1) return `${inicio} ${nombres[0]} con ${rangos.length === 2 ? 'los dos' : 'todos los'} rangos.`;
  return `${inicio} ${rangos.map((r, i) => `${nombres[i]} según ${r.quien}`).join(' y ')}.`;
}

/** Un parámetro con lo normal y lo que queda a los lados. Esquemático: el ancho de cada zona no es una medida. */
export interface Parametro {
  nombre: string;
  /** Qué se mira, en palabras de la consulta. */
  mira: string;
  /** Varias, si lo normal cambia por ejemplo con la edad. */
  escalas: { para?: string; zonas: { nombre: string; valor: string; normal?: true }[] }[];
  respaldo: Respaldo[];
}

export interface GraficaParametros extends Comun {
  tipo: 'parametros';
  parametros: Parametro[];
  nota: string;
}

export type Grafica = GraficaCurvas | GraficaRangos | GraficaParametros | GraficaExplorar;
