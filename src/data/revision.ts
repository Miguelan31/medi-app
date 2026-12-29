/** Meses que una lección puede pasar sin que alguien vuelva a leer sus fuentes. */
export const MESES_VIGENTE = 24;

/** ¿Pasaron más de 24 meses desde la última revisión? Sin fecha no se puede saber. */
export function necesitaRevision(revisado: string | undefined, hoy = new Date()): boolean {
  const limite = new Date(`${revisado ?? ''}T00:00:00Z`);
  if (Number.isNaN(limite.getTime())) return false;
  limite.setUTCMonth(limite.getUTCMonth() + MESES_VIGENTE);
  return hoy > limite;
}
