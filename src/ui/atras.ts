/**
 * El botón Atrás cierra la hoja abierta en lugar de salir de la pantalla.
 * Mientras hay una hoja, el historial tiene una sola entrada de más; al cerrarla de otro modo, se quita.
 */
let alVolver: (() => void) | undefined;
let quitando = false;

const hayEntrada = (): boolean => Boolean((history.state as { hoja?: true } | null)?.hoja);

function ajustar(): void {
  // Volver tarda un instante: si se abre otra hoja mientras tanto, se atiende al terminar.
  if (quitando || Boolean(alVolver) === hayEntrada()) return;
  if (alVolver) return history.pushState({ hoja: true }, '');
  quitando = true;
  history.back();
}

addEventListener('popstate', () => {
  if (quitando) quitando = false;
  else if (!hayEntrada()) {
    const cerrar = alVolver;
    alVolver = undefined;
    cerrar?.();
  }
  ajustar();
});
// Si la página se recargó con una hoja abierta, su entrada sobra.
ajustar();

/** Devuelve la función que avisa de que la hoja ya se cerró. */
export function cerrarConAtras(cerrar: () => void): () => void {
  alVolver = cerrar;
  ajustar();
  return () => {
    if (alVolver !== cerrar) return;
    alVolver = undefined;
    ajustar();
  };
}
