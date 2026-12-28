import type { MateriaId, NivelId } from '../data/materias.ts';

/** Direcciones internas. Las interpreta src/rutas.ts. */
export const enlaces = {
  hoy: '#/hoy',
  temario: '#/temario',
  repasar: '#/repasar',
  progreso: '#/progreso',
  buscar: '#/buscar',
  leccion: (id: string): string => `#/leccion/${id}`,
  preguntas: (id: string): string => `#/leccion/${id}/preguntas`,
  pendientes: (id: string): string => `#/leccion/${id}/pendientes`,
  materia: (id: MateriaId, nivel?: NivelId): string => `#/temario/${id}${nivel ? `/${nivel}` : ''}`,
};
