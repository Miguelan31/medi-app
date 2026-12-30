import type { GraficaEsquema } from './esquemas.ts';
import type { Comun, Respaldo } from './grafica.ts';

/** Gráficas para explorar: se mueve una sola cosa y se ve qué cambia. Cada una trae también todo junto, para consultar e imprimir. */

/** Nombre de un dibujo de `src/ui/lectura/graficas/objetos/`. */
type Objeto = string;

interface Explorable extends Comun {
  nota: string;
}

export interface Etapa {
  nombre: string;
  /** Sin él, su número. */
  boton?: string;
  /** Lo que la separa de las demás: "No es cáncer". */
  estado?: string;
  /** Ya pasó lo que se quería evitar. */
  llego?: true;
  texto: string;
  clave?: string;
  /** Sin `imagen`, un dibujo compartido. */
  objeto?: Objeto;
  /** Corchete a la derecha del dibujo, de 0 a 100: hasta dónde llega algo. */
  alcance?: { arriba: number; abajo: number; nombre: string };
  /** Una línea, para verlas todas juntas. */
  corto: string;
  /** Nombres sobre el dibujo. `x` y `y`, de 0 a 100 dentro de su cuadro. */
  pines?: { x: number; y: number; nombre: string; hacia: 'izquierda' | 'derecha' | 'arriba' }[];
  respaldo: Respaldo[];
}

/** Un proceso por momentos, sobre un mismo dibujo. */
export interface GraficaEtapas extends Explorable {
  tipo: 'etapas';
  /** WebP de la carpeta de la lección, sin la extensión: un cuadro igual de ancho por etapa. Al compilar pasa a ser su ruta. */
  imagen?: string;
  descripcion: string;
  etapas: Etapa[];
  /** Cuánto toma el camino entero. */
  tiempo?: { dato: string; texto: string; respaldo: Respaldo[] };
}

/** Lo que se ve y lo que se cuenta, para decidir entre dos conductas. */
export interface GraficaDecidir extends Explorable {
  tipo: 'decidir';
  /** Cómo se nombra lo que aporta la muestra dentro de la frase: "el color". */
  motivo: string;
  muestras: { nombre: string; objeto: Objeto; estudia?: true; respaldo: Respaldo[] }[];
  signos: { nombre: string; normal: string; estudia: string; motivo: string; respaldo: Respaldo[] }[];
  normal: { titulo: string; texto: string };
  estudia: { titulo: string; texto: string };
}

/** Cuántas de cada 100. */
export interface GraficaProporcion extends Explorable {
  tipo: 'proporcion';
  /** Qué se cuenta: "Embarazos por cada 100 mujeres en el primer año". */
  que: string;
  /** "de cada 100". */
  unidad: string;
  /** Lo que se pide elegir: "Elige un método". */
  elige: string;
  /** Las dos formas de medirlo. */
  usos: [Uso, Uso];
  grupos: string[];
  /** El que se ve al abrir: uno donde las dos cifras se separen. */
  inicio: string;
  /** Sin segundo valor, solo sale en "Ver todo junto". */
  metodos: { nombre: string; objeto: Objeto; valores: [number, number?]; grupo: number; respaldo: Respaldo[] }[];
  /** Qué dice la distancia entre las dos cifras: si son iguales, si es menor que 1 y si es mayor. */
  distancia: { igual: string; poca: string; mucha: string; respaldo: Respaldo[] };
  referencia: { texto: string; respaldo: Respaldo[] };
}
interface Uso { boton: string; frase: string }

export interface Opcion {
  nombre: string;
  objeto: Objeto;
  /** Último momento en que sirve, en horas. Sin él, sirve siempre. */
  hasta?: number;
  texto: string;
  /** Lo que se dice pasado el plazo. */
  despues?: string;
  /** Pasado el plazo todavía puede servir en algunos casos. */
  depende?: true;
  respaldo: Respaldo[];
}

/** Hasta cuándo sirve cada cosa. */
export interface GraficaPlazos extends Explorable {
  tipo: 'plazos';
  pregunta: string;
  /** En horas. */
  eje: { hasta: number; paso: number; inicio: number; marcas: { en: number; nombre: string }[] };
  opciones: Opcion[];
  /** Lo que viene después y no depende del plazo. */
  ademas?: { nombre: string; objeto: Objeto; texto: string; respaldo: Respaldo[] }[];
}

interface Carta { nombre: string; objeto?: Objeto; porque: string; respaldo: Respaldo[] }

/** Cierra un tema: primero se responde y después se ve por qué. No guarda nada. */
export interface GraficaReto extends Comun {
  tipo: 'reto';
  reto:
    /** Una sola correcta, entre los cuadros de una tira como la de `etapas`. */
    | { forma: 'elegir'; imagen: string; descripcion: string; opciones: (Carta & { correcta?: true })[] }
    /** Cada carta va a uno de dos grupos. */
    | { forma: 'clasificar'; grupos: [string, string]; cartas: (Carta & { grupo: 0 | 1 })[] }
    /** Todas las que apliquen. */
    | { forma: 'marcar'; opciones: (Carta & { correcta?: true })[] };
}

export type GraficaExplorar = GraficaEtapas | GraficaDecidir | GraficaProporcion | GraficaPlazos | GraficaReto | GraficaEsquema;

const EXPLORAR = ['etapas', 'decidir', 'proporcion', 'plazos', 'reto', 'alternar', 'escala', 'patrones', 'reparto', 'combinar'];
export const esExplorar = (g: { tipo: string }): g is GraficaExplorar => EXPLORAR.includes(g.tipo);

/** "96" horas, como se dicen: "4 días". */
export function decirHoras(horas: number): string {
  const [dias, resto] = [Math.floor(horas / 24), horas % 24];
  if (!dias) return `${horas} horas`;
  return `${dias} ${dias === 1 ? 'día' : 'días'}${resto ? ` y ${resto} h` : ''}`;
}

/** "el color, el olor y las molestias". */
export const enumerar = (partes: string[]): string =>
  partes.length < 2 ? (partes[0] ?? '') : `${partes.slice(0, -1).join(', ')} y ${partes.at(-1) ?? ''}`;

export const conComa = (n: number): string => String(n).replace('.', ',');
