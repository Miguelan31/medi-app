const simplificar = (t: string): string => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Busca todas las palabras, en cualquier orden, sin distinguir tildes ni mayúsculas. */
export function coincide(texto: string, busqueda: string): boolean {
  const base = simplificar(texto);
  return simplificar(busqueda).split(/\s+/).every((palabra) => base.includes(palabra));
}
