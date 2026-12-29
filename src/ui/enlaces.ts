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
  /** Los repasos de hoy, uno tras otro. */
  repaso: '#/repasar/preguntas',
  progreso: '#/progreso',
  ajustes: '#/ajustes',
  buscar: '#/buscar',
  /** Portada del tema. */
  leccion: (id: string): string => `#/leccion/${id}`,
  /** Una parte, para leerla. */
  leer: (id: string, parte: string): string => `#/leccion/${id}/leer/${parte}`,
  /** Lo que sigue a la última parte. */
  fin: (id: string): string => `#/leccion/${id}/fin`,
  /** Un apartado o subtítulo de la lección, como consulta. `desde` dice a dónde se vuelve; sin él, a Práctica. */
  parte: (id: string, parte: string, desde?: 'repaso' | 'preguntas'): string => `#/leccion/${id}/parte/${parte}${desde ? `/${desde}` : ''}`,
  preguntas: (id: string): string => `#/leccion/${id}/preguntas`,
};
