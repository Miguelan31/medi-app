import type { FichaPublicada } from '../../data/contenido.ts';
import { MESES_VIGENTE, necesitaRevision } from '../../data/revision.ts';

const enTexto = (fecha: string): string =>
  new Date(`${fecha}T00:00:00Z`).toLocaleDateString('es-CO', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Avisa de que las fuentes llevan demasiado tiempo sin releerse: las guías pueden haber cambiado. */
export const SinRevisar = ({ ficha: { publicada: { revisado } } }: { ficha: FichaPublicada }) => necesitaRevision(revisado) ? (
  <p class="etiqueta-borrador">
    Última revisión: {enTexto(revisado)}. Han pasado más de {MESES_VIGENTE} meses y algunas guías pueden haber cambiado.
  </p>
) : null;
