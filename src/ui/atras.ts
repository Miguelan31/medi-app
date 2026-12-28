/**
 * El botón Atrás cierra la hoja abierta en lugar de salir de la pantalla.
 * Mientras hay una hoja, el historial tiene una sola entrada de más; al cerrarla de otro modo, se quita.
 */
let alVolver: (() => void) | undefined;
let quitando = false;
let avisar: (() => void) | undefined;
/** Margen para que llegue un Atrás ya pulsado: sin él, se retrocedería dos veces y se saldría de la pantalla. */
const MARGEN = 80;
const LIMITE = 500;

const hayEntrada = (): boolean => Boolean((history.state as { hoja?: true } | null)?.hoja);

function ajustar(): void {
  // Volver tarda un instante: si se abre otra hoja mientras tanto, se atiende al terminar.
  if (quitando) return;
  if (Boolean(alVolver) === hayEntrada()) return avisar?.();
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

/** Devuelve la función que quita la entrada. Su promesa se cumple cuando el historial ya está como antes. */
export function cerrarConAtras(cerrar: () => void): () => Promise<void> {
  alVolver = cerrar;
  ajustar();
  return async () => {
    if (alVolver === cerrar) alVolver = undefined;
    await new Promise((seguir) => setTimeout(seguir, MARGEN));
    await new Promise<void>((seguir) => {
      avisar = seguir;
      setTimeout(seguir, LIMITE);
      ajustar();
    });
  };
}
