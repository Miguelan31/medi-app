/** Hacia dónde se mueve la pantalla. `quieto` solo funde: sirve para cambios dentro de una misma pantalla. */
export type Sentido = 'adelante' | 'atras' | 'siguiente' | 'anterior' | 'quieto';

/** Un tiempo de CSS en milisegundos. Al compilar, `240ms` pasa a ser `.24s`. */
export const milisegundos = (tiempo: string): number => Number.parseFloat(tiempo) * (/\dms\s*$/.test(tiempo) ? 1 : 1000);

const { dataset } = document.documentElement;
const admitidas = 'startViewTransition' in document;
// Sin View Transitions, las animaciones de entrada de CSS hacen un fundido simple.
if (admitidas) dataset.transiciones = '';

const sinMovimiento = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
const FLOTANTES = ['arriba', 'abajo'] as const;
const flotan = (): boolean[] => FLOTANTES.map((f) => document.querySelector(`[data-flota='${f}']`) !== null);

/** Dónde empieza la página en la ventana, según su desplazamiento y su ancho. */
const esquina = (): { x: number; y: number } => document.querySelector('.pagina')?.getBoundingClientRect() ?? { x: 0, y: 0 };

let activa: ViewTransition | undefined;

/**
 * Mientras dura la animación, el navegador no entrega los toques a lo que se está moviendo.
 * Por eso tocar la corta, y si el toque se perdió se repite sobre lo que hay debajo.
 */
addEventListener('pointerdown', () => activa?.skipTransition(), true);
addEventListener('click', (e) => {
  if (!e.isTrusted || e.target !== document.documentElement) return;
  document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('a, button, label, summary')?.click();
}, true);

/**
 * Anima juntas la vista que sale y la que entra. `cambiar` debe dejar el DOM listo al terminar.
 * Si ya había una animación, se corta y sigue la nueva.
 */
export function transicionar(sentido: Sentido, cambiar: () => void | Promise<void>): void {
  if (!admitidas || sinMovimiento()) return void cambiar();
  activa?.skipTransition();
  delete dataset.fundido;
  const transicion = document.startViewTransition(async () => {
    const antes = flotan();
    const previa = esquina();
    await cambiar();
    // La pantalla que sale se queda donde se veía, aunque la nueva tenga otro desplazamiento u otro ancho.
    const nueva = esquina();
    document.documentElement.style.setProperty('--desfase', `${previa.y - nueva.y}px`);
    document.documentElement.style.setProperty('--desfase-x', `${previa.x - nueva.x}px`);
    // Una barra flotante que solo está antes o después entra o sale; si está en ambas, no se mueve.
    flotan().forEach((hay, i) => {
      const clave = i ? 'abajo' : 'arriba';
      if (hay === antes[i]) delete dataset[clave];
      else dataset[clave] = hay ? 'entra' : 'sale';
    });
    dataset.sentido = sentido;
  });
  activa = transicion;
  // Se rechaza cuando otra la interrumpe: no es un error.
  transicion.ready.catch(() => undefined);
  void transicion.finished.catch(() => undefined).then(() => {
    if (activa !== transicion) return;
    activa = undefined;
    for (const eje of ['--desfase', '--desfase-x']) document.documentElement.style.removeProperty(eje);
    for (const clave of ['sentido', ...FLOTANTES]) delete dataset[clave];
  });
}

/** Funde el cambio entre claro y oscuro. La pantalla se captura entera, como una sola pieza: así todo cambia a la vez. */
export function fundirTema(cambiar: () => void): void {
  if (sinMovimiento() || document.visibilityState === 'hidden') return cambiar();
  if (!admitidas) {
    cambiar();
    // El mismo fundido simple de las demás pantallas cuando no hay View Transitions.
    const pagina = document.querySelector('.pagina');
    const duracion = pagina && milisegundos(getComputedStyle(pagina).getPropertyValue('--normal'));
    if (duracion) pagina.animate([{ opacity: 0 }, { opacity: 1 }], duracion);
    return;
  }
  activa?.skipTransition();
  dataset.fundido = '';
  const transicion = document.startViewTransition(cambiar);
  activa = transicion;
  transicion.ready.catch(() => undefined);
  void transicion.finished.catch(() => undefined).then(() => {
    if (activa === transicion) activa = undefined;
    if (!activa) delete dataset.fundido;
  });
}

/** Funde un cambio de estado dentro de la pantalla. Preact lo dibuja en la tarea siguiente. */
export const suavizar = (cambiar: () => void): void =>
  transicionar('quieto', () => {
    cambiar();
    return new Promise((listo) => setTimeout(listo));
  });
