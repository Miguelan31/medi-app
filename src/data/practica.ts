import { idRecuerdo, type Cuenta } from './avance.ts';
import type { Intento, Sesion } from './esquema.ts';
import { tienePractica, type FichaConPractica, type FichaLeccion } from './ficha.ts';
import type { Grafica } from './grafica.ts';
import type { Fuente } from './leccion.ts';
import { NIVELES, type NivelId } from './materias.ts';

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

/** Práctica nueva con hasta `cantidad` preguntas, en orden aleatorio y con sus opciones mezcladas. */
export function crearSesion(bancos: Banco[], elegibles: Clave[], cantidad: number, azar?: () => number): Sesion {
  const preguntas = mezclar(elegibles, azar).flatMap(({ leccion, pregunta }) => {
    const encontrada = bancos.find((b) => b.leccion === leccion)?.preguntas.find((p) => p.id === pregunta);
    return encontrada ? [{ leccion, pregunta, opciones: mezclar(encontrada.opciones.map((o) => o.id), azar) }] : [];
  });
  return { id: 'actual', posicion: 0, preguntas: preguntas.slice(0, cantidad), fecha: new Date().toISOString() };
}

/** Quita de una práctica guardada lo que haya cambiado en el banco desde entonces. */
export function depurarSesion(sesion: Sesion, bancos: Banco[]): Sesion {
  const vale = ({ leccion, pregunta, opciones }: Sesion['preguntas'][number]): boolean => {
    const actuales = bancos.find((b) => b.leccion === leccion)?.preguntas.find((p) => p.id === pregunta)?.opciones;
    return actuales?.length === opciones.length && actuales.every((o) => opciones.includes(o.id));
  };
  const antes = sesion.preguntas.slice(0, sesion.posicion).filter(vale).length;
  return { ...sesion, preguntas: sesion.preguntas.filter(vale), posicion: antes };
}

export const CANTIDADES = [5, 10, 20] as const;

/** Lo último que se eligió. Se guarda como ajuste. */
export interface Eleccion {
  nivel: NivelId;
  temas: string[];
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
    return bien ? { ...(e as Eleccion), personal: e?.personal === true } : undefined;
  } catch {
    return undefined;
  }
}

export interface ResumenPractica {
  /** La práctica que quedó a medias, si se puede continuar. */
  aMedias: Sesion | undefined;
  /** Preguntas cuya última respuesta fue incorrecta, por tema. */
  falladas: { ficha: FichaConPractica; preguntas: string[] }[];
  /** Última respuesta a cada pregunta practicada, por nivel y tema. */
  aciertos: { nivel: NivelId; temas: { ficha: FichaConPractica; cuenta: Cuenta }[] }[];
}

export function resumirPractica(temario: FichaLeccion[], intentos: Intento[], sesiones: Sesion[]): ResumenPractica {
  const temas = temario.filter(tienePractica);
  const de = (f: FichaConPractica): Intento[] => {
    const ids = new Set(f.practica.preguntas.map((p) => idRecuerdo(f.id, p)));
    return intentos.filter((i) => ids.has(i.id));
  };
  const [sesion] = sesiones;
  const sigue = sesion && sesion.posicion < sesion.preguntas.length &&
    sesion.preguntas.every((p) => temas.some((t) => t.id === p.leccion));
  return {
    aMedias: sigue ? sesion : undefined,
    falladas: temas
      .map((ficha) => ({ ficha, preguntas: de(ficha).filter((i) => !i.acertada).map((i) => i.pregunta) }))
      .filter((f) => f.preguntas.length > 0),
    aciertos: NIVELES.map(({ id: nivel }) => ({
      nivel,
      temas: temas.filter((t) => t.nivel === nivel).flatMap((ficha) => {
        const suyos = de(ficha);
        return suyos.length ? [{ ficha, cuenta: { hechas: suyos.filter((i) => i.acertada).length, total: suyos.length } }] : [];
      }),
    })).filter((n) => n.temas.length > 0),
  };
}
