import { bancosAbiertos, cargarBancos, cargarLeccion, buscarLeccion } from './contenido.ts';
import { diaDe, type Dia } from './dia.ts';
import type { Frase } from './dominio.ts';
import type { Fuente, Pregunta } from './leccion.ts';
import { mezclar, type Banco, type PreguntaPractica } from './practica.ts';
import { actualizarProgreso, estudioEnMemoria, importaciones, versionesVistas } from './progreso.ts';
import { idRepaso, type Pregunta as Clave } from './repaso.ts';
import { elegirVersion } from './versiones.ts';

/** Una pregunta de la ronda, con lo necesario para mostrarla. */
export type Turno = { id: string; leccion: string; titulo: string } & (
  | { tipo: 'memoria'; pregunta: Pregunta; fuentes: Fuente[] }
  | { tipo: 'practica'; pregunta: PreguntaPractica; version: string; banco: Banco; orden: string[] }
);

/** Cómo estaba todo al empezar, para mostrar al final lo que cambió. */
export interface Antes { hoy: number; frases: Map<string, Frase> }

/** Dónde se puede crear un cuestionario, y a dónde se vuelve al terminarlo. */
export type Desde = 'repasar' | 'progreso';

/** Los repasos de hoy o un cuestionario a medida, pregunta tras pregunta. */
export interface Ronda {
  dia: Dia;
  /** Distingue una ronda de otra con las mismas preguntas. */
  numero: number;
  /** Lección del cuestionario. Sin ella, son los repasos de hoy. */
  tema?: string;
  /** Pantalla desde la que se creó. */
  desde: Desde;
  antes: Antes;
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

/** Una versión de la pregunta que no se haya visto. */
function conVersion(banco: Banco, id: string, leccion: string) {
  const original = banco.preguntas.find((q) => q.id === id);
  if (!original) return undefined;
  const { version, pregunta } = elegirVersion(original, versionesVistas({ leccion, pregunta: id }));
  return { version, pregunta, orden: mezclar(pregunta.opciones.map((o) => o.id)) };
}

async function abrirTurno({ tipo, leccion, pregunta }: Clave): Promise<Turno | undefined> {
  const ficha = buscarLeccion(leccion);
  if (!ficha) return undefined;
  const comun = { id: idRepaso(tipo, leccion, pregunta), leccion, titulo: ficha.titulo };
  if (tipo === 'memoria') {
    const { preguntas, fuentes } = await cargarLeccion(ficha);
    const p = preguntas.find((q) => q.id === pregunta);
    return p && { ...comun, tipo, pregunta: p, fuentes };
  }
  const [banco] = bancosAbiertos([leccion]) ?? (await cargarBancos([leccion]));
  const elegida = banco && conVersion(banco, pregunta, leccion);
  return elegida && { ...comun, tipo, banco, ...elegida };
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
  if (actual && vale && (actual.tema || cola.length <= actual.faltan)) return actual;
  actual = undefined;
  return cola.length ? abrirRonda(cola) : undefined;
}

/** Un cuestionario con las preguntas elegidas de un tema. Sustituye a la ronda que hubiera: lo respondido ya está guardado. */
export const empezarCuestionario = (tema: string, preguntas: Clave[], desde: Desde): Promise<Ronda> => abrirRonda(mezclar(preguntas), tema, desde);

/** Al volver a la lista, lo que quedara de un cuestionario se deja: "Empezar" abre los repasos de hoy. */
export function dejarCuestionario(): void {
  if (actual?.tema) actual = undefined;
}

let rondas = 0;

async function abrirRonda(cola: Clave[], tema?: string, desde: Desde = 'repasar'): Promise<Ronda> {
  const estudio = estudioEnMemoria();
  const antes: Antes = { hoy: estudio?.repasos.cola.length ?? 0, frases: new Map(estudio?.repasos.temas.map((t) => [t.ficha.id, t.frase])) };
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
    numero: ++rondas, dia: diaDe(new Date()), ...(tema && { tema }), desde, antes, importacion: importaciones, fase: 'repasar', turnos, posicion: 0, revelada: false, elegida: undefined, total: turnos.length,
    falladas: [], faltan: cola.length - turnos.length,
  });
}

/** Pasa a la pregunta siguiente; al acabar, a las falladas una vez más y después al resultado. */
export function avanzar(ronda: Ronda, fallada: boolean): Ronda {
  const falladas = fallada && ronda.fase === 'repasar' ? [...ronda.falladas, ronda.turnos[ronda.posicion] as Turno] : ronda.falladas;
  const siguiente = { ...ronda, falladas, posicion: ronda.posicion + 1, revelada: false, elegida: undefined };
  if (siguiente.posicion < ronda.turnos.length) return siguiente;
  if (ronda.fase === 'repasar' && falladas.length) {
    const otraVez = falladas.map((t) => (t.tipo === 'practica' ? { ...t, ...conVersion(t.banco, t.pregunta.id, t.leccion) } : t));
    return { ...siguiente, fase: 'practicar', turnos: otraVez, posicion: 0 };
  }
  return { ...siguiente, fase: 'fin' };
}
