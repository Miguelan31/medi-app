import type { NivelId } from '../data/materias.ts';

/** Direcciones internas. Las interpreta src/rutas.ts. */
export const enlaces = {
  hoy: '#/hoy',
  /** Sin nivel abre el último usado. */
  temario: '#/temario',
  nivel: (nivel: NivelId): string => `#/temario/${nivel}`,
  repasar: '#/repasar',
  progreso: '#/progreso',
  buscar: '#/buscar',
  leccion: (id: string): string => `#/leccion/${id}`,
  preguntas: (id: string): string => `#/leccion/${id}/preguntas`,
  pendientes: (id: string): string => `#/leccion/${id}/pendientes`,
};
