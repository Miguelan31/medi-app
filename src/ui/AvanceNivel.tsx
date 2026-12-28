import { textoAvance } from '../data/avance.ts';

/** Acompaña siempre al dorado: el porcentaje nunca se comunica solo con el dibujo. */
export const AvanceNivel = ({ nombre, avance }: { nombre: string; avance: number | undefined }) => (
  <span class="secundario">{nombre}: {textoAvance(avance)}</span>
);
