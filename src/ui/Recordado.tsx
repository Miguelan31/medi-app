import type { Avance } from '../data/progreso.ts';

/** Resumen de una materia. Sin preguntas publicadas no se inventa un porcentaje. */
export const Recordado = ({ avance }: { avance: Avance | undefined }) => (
  <span class="secundario">
    {avance?.porcentaje === undefined
      ? 'Aún sin preguntas'
      : `Recuerdas ${avance.porcentaje}\u00a0% (${avance.recordadas} de ${avance.total})`}
  </span>
);
