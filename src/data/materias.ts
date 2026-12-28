/** La única materia. Su `id` está en la carpeta de contenido y en el progreso guardado: no lo cambies. */
export const MATERIA = { id: 'ginecologia-obstetricia', nombre: 'Ginecología y Obstetricia' } as const;

/** Materias que tuvo la app. Sus direcciones llevan al temario y las copias que las mencionan se importan sin ellas. */
export const RETIRADAS: readonly string[] = ['medicina-legal', 'etica-medica', 'historia-medicina'];

export const NIVELES = [
  { id: 'basico', nombre: 'Básico' },
  { id: 'intermedio', nombre: 'Intermedio' },
  { id: 'avanzado', nombre: 'Avanzado' },
] as const;

export type NivelId = (typeof NIVELES)[number]['id'];

export const nombreNivel = (id: NivelId): string => NIVELES.find((n) => n.id === id)?.nombre ?? id;

export const esNivel = (id: string | undefined): id is NivelId => NIVELES.some((n) => n.id === id);
