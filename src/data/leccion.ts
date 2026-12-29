import type { Grafica } from './grafica.ts';

/** Estructura de una lección ya convertida. No contiene nada sobre su apariencia. */
export type Fragmento = string | { fuerte: string } | { citas: string[] };

export type Bloque =
  | { tipo: 'parrafo'; texto: Fragmento[] }
  | { tipo: 'subtitulo'; id: string; texto: string }
  | { tipo: 'lista'; ordenada: boolean; puntos: Fragmento[][] }
  | { tipo: 'tabla'; cabecera: Fragmento[][]; filas: Fragmento[][][] }
  | { tipo: 'grafico'; svg: string; pie: string }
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
}

export interface Fuente {
  id: string;
  titulo: string;
  organizacion: string;
  anio: string;
  oficial: boolean;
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
