import { bancosAbiertos, cargarBancos, cargarLeccion, buscarLeccion } from './contenido.ts';
import { diaDe, type Dia } from './dia.ts';
import type { Repaso } from './esquema.ts';
import type { Fuente, Pregunta } from './leccion.ts';
import { mezclar, type Banco, type PreguntaPractica } from './practica.ts';
import { actualizarProgreso, estudioEnMemoria, importaciones } from './progreso.ts';

/** Una pregunta de la ronda, con lo necesario para mostrarla. */
export type Turno = { id: string; leccion: string; titulo: string } & (
  | { tipo: 'memoria'; pregunta: Pregunta; fuentes: Fuente[] }
  | { tipo: 'practica'; pregunta: PreguntaPractica; banco: Banco; orden: string[] }
);

/** Los repasos de hoy, uno tras otro. */
export interface Ronda {
  dia: Dia;
  importacion: number;
  /** `practicar`: las falladas, una vez más y sin guardar nada. */
  fase: 'repasar' | 'practicar' | 'fin';
  turnos: Turno[];
  posicion: number;
  /** La respuesta ya se ve (memoria) o qué opción se comprobó (Práctica). */
  revelada: boolean;
  elegida: string | undefined;
  total: number;
  falladas: Turno[];
  /** Preguntas que no se pudieron abrir sin internet. Siguen pendientes. */
  faltan: number;
}

/** Vive mientras la app esté abierta: permite ir a la lección y volver a la misma pregunta. */
let actual: Ronda | undefined;
let enCamino: Promise<Ronda | undefined> | undefined;

export const rondaActual = (): Ronda | undefined => actual;
export const guardarRonda = (ronda: Ronda): Ronda => (actual = ronda);

async function abrirTurno({ id, tipo, leccion, pregunta }: Repaso): Promise<Turno | undefined> {
  const ficha = buscarLeccion(leccion);
  if (!ficha) return undefined;
  const comun = { id, leccion, titulo: ficha.titulo };
  if (tipo === 'memoria') {
    const { preguntas, fuentes } = await cargarLeccion(ficha);
    const p = preguntas.find((q) => q.id === pregunta);
    return p && { ...comun, tipo, pregunta: p, fuentes };
  }
  const [banco] = bancosAbiertos([leccion]) ?? (await cargarBancos([leccion]));
  const p = banco?.preguntas.find((q) => q.id === pregunta);
  return banco && p && { ...comun, tipo, pregunta: p, banco, orden: mezclar(p.opciones.map((o) => o.id)) };
}

/** Sigue con la ronda de hoy o arma otra con lo que toque. Falla si no se pudo abrir ninguna pregunta. */
export function prepararRonda(): Promise<Ronda | undefined> {
  // La navegación y la pantalla la piden a la vez: es la misma.
  enCamino ??= armar().finally(() => (enCamino = undefined));
  return enCamino;
}

async function armar(): Promise<Ronda | undefined> {
  const dia = diaDe(new Date());
  const vale = actual?.dia === dia && actual.importacion === importaciones;
  if (vale && actual?.fase !== 'fin') return actual;
  await actualizarProgreso();
  const cola = estudioEnMemoria()?.repasos.cola ?? [];
  // Terminada, se sigue mostrando su resultado mientras no haya más por repasar.
  if (actual && vale && cola.length <= actual.faltan) return actual;
  actual = undefined;
  if (!cola.length) return undefined;
  // De una en una: la primera pregunta de cada lección la descarga y las demás la encuentran abierta.
  const turnos: Turno[] = [];
  let fallo: unknown;
  const sinAbrir = new Set<string>();
  for (const r of cola) {
    if (sinAbrir.has(`${r.tipo}/${r.leccion}`)) continue;
    try {
      const turno = await abrirTurno(r);
      if (turno) turnos.push(turno);
    } catch (error) {
      fallo = error;
      sinAbrir.add(`${r.tipo}/${r.leccion}`);
    }
  }
  if (!turnos.length) throw fallo ?? new Error('Sin preguntas');
  return guardarRonda({
    dia, importacion: importaciones, fase: 'repasar', turnos, posicion: 0, revelada: false, elegida: undefined, total: turnos.length,
    falladas: [], faltan: cola.length - turnos.length,
  });
}

/** Pasa a la pregunta siguiente; al acabar, a las falladas una vez más y después al resultado. */
export function avanzar(ronda: Ronda, fallada: boolean): Ronda {
  const falladas = fallada && ronda.fase === 'repasar' ? [...ronda.falladas, ronda.turnos[ronda.posicion] as Turno] : ronda.falladas;
  const siguiente = { ...ronda, falladas, posicion: ronda.posicion + 1, revelada: false, elegida: undefined };
  if (siguiente.posicion < ronda.turnos.length) return siguiente;
  if (ronda.fase === 'repasar' && falladas.length) {
    const otraVez = falladas.map((t) => (t.tipo === 'practica' ? { ...t, orden: mezclar(t.orden) } : t));
    return { ...siguiente, fase: 'practicar', turnos: otraVez, posicion: 0 };
  }
  return { ...siguiente, fase: 'fin' };
}
