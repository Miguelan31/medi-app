import type { NivelId } from '../data/materias.ts';
import type { ModuloId } from '../data/modulos.ts';

/** Direcciones internas. Las interpreta src/rutas.ts. */
export const enlaces = {
  hoy: '#/hoy',
  /** Sin nivel abre el último usado. */
  temario: '#/temario',
  nivel: (nivel: NivelId): string => `#/temario/${nivel}`,
  /** El temario con ese módulo abierto. */
  modulo: (nivel: NivelId, modulo: ModuloId): string => `#/temario/${nivel}/${modulo}`,
  practica: '#/practica',
  /** La práctica en curso o su resultado. */
  sesion: '#/practica/preguntas',
  repasar: '#/repasar',
  progreso: '#/progreso',
  buscar: '#/buscar',
  leccion: (id: string): string => `#/leccion/${id}`,
  /** Un apartado o subtítulo de la lección, desde Práctica. */
  parte: (id: string, parte: string): string => `#/leccion/${id}/parte/${parte}`,
  preguntas: (id: string): string => `#/leccion/${id}/preguntas`,
  pendientes: (id: string): string => `#/leccion/${id}/pendientes`,
};
