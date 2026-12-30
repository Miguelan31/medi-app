import type { Comun, Respaldo } from './grafica.ts';

/** Modelos de esquema que no necesitan un dibujo por cada caso. Se eligen con la tabla de docs/contenido.md. */

export type Cinta = 'verde' | 'rosa' | 'oro' | 'azul';

interface Esquema extends Comun {
  nota: string;
  /** Lo que se pide elegir: "Elige una etapa". */
  elige: string;
}

export interface Situacion {
  boton: string;
  /** Uno o dos cuadros de la tira, con lo que pasa en cada uno. */
  cuadros: { en: number; nombre: string; estado?: string; /** El estado es el que se quiere evitar. */ mal?: true; texto: string }[];
  final: { titulo: string; texto: string };
  /** Es la situación que se quiere evitar. */
  llego?: true;
  respaldo: Respaldo[];
}

/** Dos o tres situaciones de lo mismo: con y sin, uno y otro. */
export interface GraficaAlternar extends Esquema {
  tipo: 'alternar';
  imagen: string;
  /** Cuántos cuadros trae la tira. */
  cuadros: number;
  situaciones: Situacion[];
}

export interface Tramo {
  nombre: string;
  desde: number;
  hasta: number;
  /** Como se lee: "Antes de los 8". */
  valor: string;
  texto: string;
  cinta: Cinta;
  /** Cuadro de la tira que lo acompaña. */
  en?: number;
  /** Nombre sobre ese cuadro. */
  rotulo?: string;
  respaldo: Respaldo[];
}

/** Rangos sobre un mismo eje: edades, días, pH. */
export interface GraficaEscala extends Esquema {
  tipo: 'escala';
  imagen?: string;
  cuadros?: number;
  eje: { desde: number; hasta: number; nombre: string; marcas: number[]; extremos?: [string, string] };
  /** Los tramos toman el color de su lugar en la tira de pH. */
  ph?: true;
  /** Un momento que se compara con todos. */
  linea?: { en: number; nombre: string };
  inicio: string;
  tramos: Tramo[];
}

/** Curvas que se distinguen por su forma. */
export interface GraficaPatrones extends Esquema {
  tipo: 'patrones';
  /** Ancho del eje, en días. */
  hasta: number;
  /** Franja que se repite, como la regla. */
  franjas?: { nombre: string; tramos: [number, number][] };
  /** Qué hay a cada lado: "Pierde poco" y "Pierde mucho". */
  extremos?: [string, string];
  patrones: { nombre: string; estado: string; texto: string; cinta: Cinta; curva: [number, number][]; respaldo: Respaldo[] }[];
}

/** Qué pasa con cada diez. */
export interface GraficaReparto extends Esquema {
  tipo: 'reparto';
  partes: { cuantos: number; nombre: string; objeto: string; texto: string; respaldo: Respaldo[] }[];
}

/** Dos elecciones que arman una palabra. */
export interface GraficaCombinar extends Esquema {
  tipo: 'combinar';
  filas: { titulo: string; opciones: string[] };
  columnas: { titulo: string; opciones: [string, string] };
  /** Una por fila y columna, en ese orden. La segunda columna es la que preocupa. */
  resultados: { raiz: string; final: string; texto: string; respaldo: Respaldo[] }[][];
}

export type GraficaEsquema = GraficaAlternar | GraficaEscala | GraficaPatrones | GraficaReparto | GraficaCombinar;

/** Curva suave por sus puntos, para el atributo `d`. No se pasa de los valores dados. */
export function trazar(puntos: [number, number][]): string {
  return puntos.map(([x, y], i) => {
    const antes = puntos[i - 1];
    if (!antes) return `M${x} ${y}`;
    const medio = (antes[0] + x) / 2;
    return `C${medio} ${antes[1]} ${medio} ${y} ${x} ${y}`;
  }).join('');
}
