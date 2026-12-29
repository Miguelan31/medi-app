import type { FichaPublicada } from '../../data/contenido.ts';
import type { Estudio } from '../../data/progreso.ts';

/** "14 min · 3 de 10 partes leídas". El estado se escribe siempre: nunca depende solo de la marca. */
export function detalleDe(l: FichaPublicada, estudio: Estudio): string {
  const estado = estudio.estadoLeccion(l);
  const leidas = estudio.leidas(l);
  return [
    `${l.publicada.minutos} min`,
    estado === 'completada' && 'Completado',
    estado === 'en-curso' && (leidas ? `${leidas} de ${l.publicada.partes} partes leídas` : 'En curso'),
    l.publicada.borrador && 'Borrador',
  ].filter(Boolean).join(' · ');
}

/** Parte leída de un tema, de 0 a 1, para su marca. Uno recién empezado también se nota. */
export function avanceDe(l: FichaPublicada, estudio: Estudio): number {
  const estado = estudio.estadoLeccion(l);
  if (!estado) return 0;
  return estado === 'completada' ? 1 : Math.min(0.95, Math.max(0.08, (estudio.leidas(l) ?? 0) / l.publicada.partes));
}
