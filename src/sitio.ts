import { leccionAbierta } from './data/contenido.ts';
import { nombreNivel } from './data/materias.ts';
import { nombreModulo } from './data/modulos.ts';
import { dividir, parteCon } from './data/partes.ts';
import { sesionEnMemoria } from './data/progreso.ts';
import type { Sitio } from './data/regreso.ts';
import { rondaActual } from './data/ronda.ts';
import type { Ruta } from './rutas.ts';

type Descrito = Pick<Sitio, 'titulo' | 'detalle' | 'efimero'>;
const SECCIONES = { practica: 'Práctica', repasar: 'Repasar', progreso: 'Progreso', ajustes: 'Ajustes', buscar: 'Buscar' } as const;
const pregunta = (posicion: number, total: number): string => `Pregunta ${posicion + 1} de ${total}`;

/** Cómo se nombra una pantalla al ofrecer volver a ella. Sin nada a medias, como en un resultado, no se ofrece. */
export function describir(ruta: Ruta): Descrito | undefined {
  switch (ruta.seccion) {
    case 'hoy':
    case 'perdida': return undefined;
    case 'sesion': {
      const s = sesionEnMemoria();
      return s && s.posicion < s.preguntas.length ? { titulo: 'Tu práctica', detalle: pregunta(s.posicion, s.preguntas.length) } : undefined;
    }
    case 'repaso': {
      const r = rondaActual();
      if (!r || r.fase === 'fin') return undefined;
      const detalle = r.fase === 'practicar' ? 'Las falladas, una vez más' : pregunta(r.posicion, r.turnos.length);
      return { titulo: r.tema ? 'Tu cuestionario' : 'Tus repasos', detalle, ...(r.tema && { efimero: true as const }) };
    }
    case 'temario': return { titulo: 'Temario', detalle: ruta.modulo ? nombreModulo(ruta.modulo) : ruta.nivel ? `Nivel ${nombreNivel(ruta.nivel).toLowerCase()}` : 'Niveles y módulos' };
    case 'preguntas': return { titulo: ruta.leccion.titulo, detalle: 'Preguntas de memoria' };
    case 'leccion': {
      const { titulo } = ruta.leccion;
      if (!('parte' in ruta.lugar)) return { titulo, detalle: ruta.lugar.en === 'fin' ? 'Final del tema' : 'Partes del tema' };
      const partes = dividir(leccionAbierta(ruta.leccion)?.secciones ?? []);
      const parte = parteCon(partes, ruta.lugar.parte);
      return { titulo, detalle: parte ? `Parte ${partes.indexOf(parte) + 1} de ${partes.length}: ${parte.titulo}` : 'Lectura' };
    }
    default: return { titulo: SECCIONES[ruta.seccion], detalle: 'La última pantalla que abriste' };
  }
}
