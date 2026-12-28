export const MATERIAS = [
  { id: 'ginecologia-obstetricia', nombre: 'Ginecología y Obstetricia', corto: 'Ginecología' },
  { id: 'medicina-legal', nombre: 'Medicina legal', corto: 'Medicina legal' },
  { id: 'etica-medica', nombre: 'Ética médica', corto: 'Ética médica' },
  { id: 'historia-medicina', nombre: 'Historia de la medicina', corto: 'Historia' },
] as const;

export const NIVELES = [
  { id: 'basico', nombre: 'Básico' },
  { id: 'intermedio', nombre: 'Intermedio' },
  { id: 'avanzado', nombre: 'Avanzado' },
] as const;

export type Materia = (typeof MATERIAS)[number];
export type MateriaId = Materia['id'];
export type NivelId = (typeof NIVELES)[number]['id'];

export const buscarMateria = (id: string | undefined): Materia | undefined =>
  MATERIAS.find((m) => m.id === id);

export const nombreNivel = (id: NivelId): string => NIVELES.find((n) => n.id === id)?.nombre ?? id;

export const esNivel = (id: string | undefined): id is NivelId => NIVELES.some((n) => n.id === id);
