import type { Grafica } from './grafica.ts';

/** Estructura de una lección ya convertida. No contiene nada sobre su apariencia. */
export type Fragmento = string | { fuerte: string } | { citas: string[] } | { enlace: string; texto: string };

export type Bloque =
  | { tipo: 'parrafo'; texto: Fragmento[] }
  | { tipo: 'subtitulo'; id: string; texto: string }
  /** `numeros`: los del dibujo que va justo antes; `null` si esa fila no está en él. */
  | { tipo: 'lista'; ordenada: boolean; puntos: Fragmento[][]; numeros?: (number | null)[] }
  /** `modo`: dos columnas enfrentadas; en `contraste`, la segunda es la que preocupa. `claves`: filas que deciden. `dibujo`: ruta de una tira, un cuadro por columna. */
  /** `compara`: se leen todos los encabezados. `enFila`: también el de la primera columna, porque sin él no se entiende. */
  | { tipo: 'tabla'; cabecera: Fragmento[][]; filas: Fragmento[][][]; numeros?: (number | null)[]; compara?: true; enFila?: true; modo?: 'frente' | 'contraste'; claves?: number[]; dibujo?: string }
  | { tipo: 'grafico'; svg: string; pie: string }
  /** SVG con sus nombres. La ruta del dibujo está en `data-href`: se pone al acercarse. */
  | { tipo: 'ilustracion'; svg: string; pie: string; numerada?: true }
  | { tipo: 'interactiva'; grafica: Grafica };

export interface Seccion {
  id: string;
  titulo: string;
  bloques: Bloque[];
}

export interface Pregunta {
  id: string;
  tipo: 'comprension' | 'aplicacion';
  pregunta: string;
  respuesta: string;
  explicacion: string;
  fuentes: string[];
  /** Id del apartado o subtítulo que la explica. Falta en lecciones guardadas sin conexión antes de este dato. */
  seccion?: string;
}

export const TIPOS_FUENTE = {
  oficial: 'Norma o guía oficial',
  evidencia: 'Evidencia científica',
  educativo: 'Material educativo',
} as const;
export type TipoFuente = keyof typeof TIPOS_FUENTE;
export const esTipoFuente = (t: string | undefined): t is TipoFuente => t !== undefined && Object.hasOwn(TIPOS_FUENTE, t);

export interface Fuente {
  id: string;
  titulo: string;
  organizacion: string;
  anio: string;
  /** Falta en las lecciones guardadas para usar sin internet antes de que existiera. */
  tipo?: TipoFuente | undefined;
  /** Nivel de evidencia, solo si la propia fuente lo indica. */
  evidencia?: string;
  /** Día en que se leyó, AAAA-MM-DD. */
  consulta?: string;
  enlace: string;
  /** Fecha de actualización u otra precisión sobre lo que se leyó. */
  nota: string;
}

export interface Leccion {
  id: string;
  secciones: Seccion[];
  preguntas: Pregunta[];
  /** En el orden en que se numeran. */
  fuentes: Fuente[];
}
