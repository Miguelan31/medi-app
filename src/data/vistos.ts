import type { Lectura } from './esquema.ts';

/** Lo visto en otras sesiones. Las lecturas antiguas no lo guardaban: cuentan los apartados anteriores a su punto. */
export function vistosAlAbrir(apartados: string[], lectura: Lectura | undefined): string[] {
  if (!lectura) return [];
  if (lectura.vistos) return apartados.filter((id) => lectura.vistos?.includes(id));
  // Quedarse en las fuentes o las preguntas, que iban después, es haber pasado por todo el texto.
  if (['fuentes', 'preguntas'].includes(lectura.seccion)) return apartados;
  return apartados.slice(0, Math.max(0, apartados.indexOf(lectura.seccion)));
}
