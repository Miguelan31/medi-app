import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { cerrarConAtras } from './atras.ts';
import './dialogo.css';

interface Props {
  titulo: string;
  /** Recibe la función que cierra la ventana con su animación. */
  children: (cerrar: () => void) => ComponentChildren;
  /** Se llama cuando la ventana ya salió: es el momento de quitarla. */
  onCerrar: () => void;
  /** `hoja` sube desde abajo en celular: sirve para consultar algo sin salir de la lectura. */
  variante?: 'centro' | 'hoja';
}

const animaciones = (e: Element): Promise<unknown> =>
  Promise.allSettled(e.getAnimations({ subtree: true }).map((a) => a.finished));

/** Milisegundos en que un segundo toque, dado a la hoja que ya se iba, no quita el foco. */
const DOBLE_TOQUE = 400;

/** Devuelve el foco a donde estaba y lo sostiene un instante. */
function devolverFoco(a: Element | null): void {
  if (!(a instanceof HTMLElement)) return;
  const enfocar = (): void => a.focus({ preventScroll: true });
  const alPerderlo = (e: FocusEvent): void => {
    if (!e.relatedTarget) setTimeout(() => { if (document.activeElement === document.body) enfocar(); });
  };
  enfocar();
  a.addEventListener('blur', alPerderlo);
  setTimeout(() => a.removeEventListener('blur', alPerderlo), DOBLE_TOQUE);
}

const fuera = (e: MouseEvent & { currentTarget: Element }): boolean => {
  const { left, right, top, bottom } = e.currentTarget.getBoundingClientRect();
  return e.target === e.currentTarget && (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom);
};

/** Ventana modal nativa. Se cierra con su botón, tocando fuera, con Escape o con Atrás. */
export function Dialogo({ titulo, children, onCerrar, variante = 'centro' }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const cerrar = useRef<() => void>(() => undefined);
  const terminar = useRef(onCerrar);
  terminar.current = onCerrar;
  const empezoFuera = useRef(false);

  useLayoutEffect(() => {
    const ventana = ref.current;
    if (!ventana) return;
    const anterior = document.activeElement;
    let saliendo = false;
    let historial: Promise<void> | undefined;
    ventana.showModal();
    // Medirla fija el punto de partida de la animación.
    ventana.getBoundingClientRect();
    ventana.dataset.abierto = '';
    void animaciones(ventana).then(() => {
      if (!saliendo) ventana.dataset.quieto = '';
    });
    const soltar = cerrarConAtras(() => cerrar.current());
    cerrar.current = () => {
      if (saliendo) return;
      saliendo = true;
      historial = soltar();
      delete ventana.dataset.quieto;
      delete ventana.dataset.abierto;
      // Sigue siendo modal hasta que el historial está en su sitio: así ningún toque se cruza con él.
      void Promise.all([animaciones(ventana), historial]).then(() => ventana.close());
    };
    // También llega aquí si el navegador la cierra por su cuenta.
    const alCerrarse = (): void => {
      saliendo = true;
      historial ??= soltar();
      devolverFoco(anterior);
      terminar.current();
    };
    ventana.addEventListener('close', alCerrarse);
    return () => {
      ventana.removeEventListener('close', alCerrarse);
      if (!historial) void soltar();
    };
  }, []);

  return (
    <dialog ref={ref} class={`dialogo dialogo-${variante}${variante === 'hoja' ? ' vidrio' : ''}`} aria-labelledby="dialogo-titulo"
      onCancel={(e) => { e.preventDefault(); cerrar.current(); }}
      onPointerDown={(e) => { empezoFuera.current = fuera(e); }}
      onClick={(e) => { if (empezoFuera.current && fuera(e)) cerrar.current(); }}>
      <h2 id="dialogo-titulo">{titulo}</h2>
      {children(() => cerrar.current())}
    </dialog>
  );
}
