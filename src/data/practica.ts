import { idRecuerdo } from './avance.ts';
import type { Intento, Sesion } from './esquema.ts';
import { tienePractica, type FichaConPractica, type FichaLeccion } from './ficha.ts';
import type { Grafica } from './grafica.ts';
import type { Fuente } from './leccion.ts';
import { NIVELES, type NivelId } from './materias.ts';
import { buscarVersion, elegirVersion, ORIGINAL, type Clase } from './versiones.ts';

export interface Opcion {
  /** Fijo y sin relación con el orden en que se muestra. */
  id: string;
  texto: string;
  correcta?: true;
  /** Por qué es correcta o por qué no lo es. */
  porque: string;
}

/** Qué parte de una gráfica de la lección se muestra en una pregunta. Nunca lleva su título ni su conclusión. */
export interface GraficaPregunta {
  /** Id en graficas.json. */
  id: string;
  /** Lo que se ve, para quien usa lector de pantalla. No revela la respuesta. */
  descripcion: string;
  caso?: string;
  momento?: string;
  visibles?: string[];
  /** Nombres que sustituyen a los de las curvas, por ejemplo "A". */
  rotulos?: Record<string, string>;
  /** Valor marcado en una gráfica de rangos. */
  valor?: number;
}

export const TIPOS_PRACTICA = { concepto: 'Concepto', caso: 'Caso clínico', grafica: 'Interpretar una gráfica' } as const;
export const DIFICULTADES = ['baja', 'media', 'alta'] as const;

/** Otra forma de preguntar lo mismo. Lo que no lleva, lo toma de la pregunta. */
export type Variante = Pick<PreguntaPractica, 'id' | 'tipo' | 'enunciado' | 'opciones'> & Partial<Pick<PreguntaPractica, 'dificultad' | 'fuentes' | 'seccion'>> & {
  /** Sin aprobar: no sale en la app publicada, aunque la pregunta sí. */
  borrador?: true;
};

export interface PreguntaPractica {
  id: string;
  /** Id de la lección. */
  tema: string;
  nivel: NivelId;
  dificultad: (typeof DIFICULTADES)[number];
  tipo: keyof typeof TIPOS_PRACTICA;
  enunciado: string;
  grafica?: GraficaPregunta;
  opciones: Opcion[];
  fuentes: string[];
  /** Id del apartado o subtítulo de la lección que lo explica. */
  seccion: string;
  /** Se turnan con la original para que no se repita el mismo enunciado. */
  variantes?: Variante[];
}

/** Archivo que descarga la app: las preguntas de una lección con lo necesario para corregirlas. */
export interface Banco {
  leccion: string;
  preguntas: PreguntaPractica[];
  fuentes: Fuente[];
  graficas: Record<string, Grafica>;
}

export interface Clave {
  leccion: string;
  pregunta: string;
}

/** Mezcla sin cambiar la lista original. `azar` se puede fijar en las pruebas. */
export function mezclar<T>(lista: readonly T[], azar: () => number = Math.random): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j] as T, copia[i] as T];
  }
  return copia;
}

export interface ComoCrear {
  /** Versiones ya vistas de cada pregunta. */
  vistas?: (clave: Clave) => readonly string[] | undefined;
  clase?: Clase | undefined;
  azar?: () => number;
}

/** Práctica nueva con hasta `cantidad` preguntas, en orden aleatorio, en una versión que no se haya visto y con sus opciones mezcladas. */
export function crearSesion(bancos: Banco[], elegibles: Clave[], cantidad: number, { vistas, clase, azar }: ComoCrear = {}): Sesion {
  const preguntas = mezclar(elegibles, azar).slice(0, cantidad).flatMap(({ leccion, pregunta }) => {
    const encontrada = bancos.find((b) => b.leccion === leccion)?.preguntas.find((p) => p.id === pregunta);
    if (!encontrada) return [];
    const elegida = elegirVersion(encontrada, vistas?.({ leccion, pregunta }), clase, azar);
    const opciones = mezclar(elegida.pregunta.opciones.map((o) => o.id), azar);
    return [{ leccion, pregunta, opciones, ...(elegida.version !== ORIGINAL && { version: elegida.version }) }];
  });
  return { id: 'actual', posicion: 0, preguntas, fecha: new Date().toISOString() };
}

/** Quita de una práctica guardada lo que haya cambiado en el banco desde entonces. */
export function depurarSesion(sesion: Sesion, bancos: Banco[]): Sesion {
  const vale = ({ leccion, pregunta, opciones, version }: Sesion['preguntas'][number]): boolean => {
    const actual = bancos.find((b) => b.leccion === leccion)?.preguntas.find((p) => p.id === pregunta);
    const actuales = actual && buscarVersion(actual, version)?.opciones;
    return actuales?.length === opciones.length && actuales.every((o) => opciones.includes(o.id));
  };
  const antes = sesion.preguntas.slice(0, sesion.posicion).filter(vale).length;
  return { ...sesion, preguntas: sesion.preguntas.filter(vale), posicion: antes };
}

/** Qué preguntas se quieren. `todas` mezcla los demás. */
export const TIPOS_ELEGIBLES = {
  todas: { nombre: 'Mezcla de todo', detalle: 'De todos los tipos, al azar' },
  caso: { nombre: 'Casos clínicos', detalle: 'Decidir con una paciente delante' },
  concepto: { nombre: 'Conceptos', detalle: 'Ideas, definiciones y gráficas' },
  falladas: { nombre: 'Las que fallaste', detalle: 'Tu última respuesta no fue la correcta' },
  nuevas: { nombre: 'Las que no has visto', detalle: 'Preguntas nuevas para ti' },
} as const;
export type TipoElegible = keyof typeof TIPOS_ELEGIBLES;

export const CANTIDADES = [5, 10, 20] as const;

/** Lo último que se eligió. Se guarda como ajuste. */
export interface Eleccion {
  nivel: NivelId;
  temas: string[];
  /** Falta en lo guardado antes de poder elegirlo. */
  tipo?: TipoElegible;
  cantidad: number;
  /** El número se escribió en "Personalizado". */
  personal: boolean;
}

/** Ajusta la cantidad a lo que hay: la opción más cercana que cabe o, si no cabe ninguna, todas las disponibles. */
export function ajustarCantidad(elegida: Pick<Eleccion, 'cantidad' | 'personal'>, disponibles: number): Pick<Eleccion, 'cantidad' | 'personal'> {
  if (elegida.cantidad >= 1 && elegida.cantidad <= disponibles) return elegida;
  if (elegida.personal) return { cantidad: Math.max(1, disponibles), personal: true };
  const cabe = CANTIDADES.findLast((c) => c <= disponibles);
  return cabe ? { cantidad: cabe, personal: false } : { cantidad: Math.max(1, disponibles), personal: true };
}

export function leerEleccion(valor: string | undefined): Eleccion | undefined {
  try {
    const e = JSON.parse(valor ?? '') as Partial<Eleccion> | null;
    const bien = NIVELES.some((n) => n.id === e?.nivel) && Array.isArray(e?.temas) && Number.isInteger(e?.cantidad);
    if (!bien) return undefined;
    const { tipo, ...resto } = e as Eleccion;
    return { ...resto, personal: e?.personal === true, ...(tipo && tipo in TIPOS_ELEGIBLES && { tipo }) };
  } catch {
    return undefined;
  }
}

export interface ResumenPractica {
  /** La práctica que quedó a medias, si se puede continuar. */
  aMedias: Sesion | undefined;
  /** Si la última respuesta a cada pregunta practicada fue correcta, por `idRecuerdo`. */
  ultimas: ReadonlyMap<string, boolean>;
}

export function resumirPractica(temario: FichaLeccion[], intentos: Intento[], sesiones: Sesion[]): ResumenPractica {
  const temas = temario.filter(tienePractica);
  const [sesion] = sesiones;
  const sigue = sesion && sesion.posicion < sesion.preguntas.length &&
    sesion.preguntas.every((p) => temas.some((t) => t.id === p.leccion));
  return { aMedias: sigue ? sesion : undefined, ultimas: new Map(intentos.map((i) => [i.id, i.acertada])) };
}

/** Preguntas de unos temas que son del tipo pedido. */
export function elegibles(temas: FichaConPractica[], tipo: TipoElegible, ultimas: ResumenPractica['ultimas']): Clave[] {
  return temas.flatMap(({ id: leccion, practica }) => practica.preguntas.filter((pregunta, i) => {
    const ultima = ultimas.get(idRecuerdo(leccion, pregunta));
    switch (tipo) {
      case 'caso': return practica.casos.includes(i);
      case 'concepto': return practica.conceptos.includes(i);
      case 'falladas': return ultima === false;
      case 'nuevas': return ultima === undefined;
      default: return true;
    }
  }).map((pregunta) => ({ leccion, pregunta })));
}
