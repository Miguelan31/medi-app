import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';

type Variable = '--alto-flotante' | '--alto-arriba';
/** Barras medidas ahora mismo: al cambiar el menú por la barra de acción pueden coincidir un instante. */
const altos: Record<Variable, Map<HTMLElement, number>> = { '--alto-flotante': new Map(), '--alto-arriba': new Map() };

/**
 * Mide una barra flotante y publica su alto en una variable CSS.
 * Con ella la página deja espacio de sobra, aunque el texto ampliado haga crecer la barra.
 */
export function useAlto(ref: { current: HTMLElement | null }, variable: Variable): void {
  const ahora = useRef<(() => void) | undefined>(undefined);
  useLayoutEffect(() => {
    const elemento = ref.current;
    if (!elemento) return;
    const publicar = (alto: number): void => {
      altos[variable].set(elemento, alto);
      document.documentElement.style.setProperty(variable, `${Math.max(0, ...altos[variable].values())}px`);
    };
    const medir = (): void => publicar(getComputedStyle(elemento).position === 'fixed' ? elemento.offsetHeight : 0);
    const observador = new ResizeObserver(medir);
    observador.observe(elemento);
    addEventListener('resize', medir);
    ahora.current = medir;
    return () => {
      ahora.current = undefined;
      observador.disconnect();
      removeEventListener('resize', medir);
      publicar(0);
      altos[variable].delete(elemento);
    };
  }, []);
  // Si cambia su contenido, se mide antes de dibujar: el observador llega tarde y movería lo que se apoya en ella a mitad de una transición.
  useLayoutEffect(() => ahora.current?.());
}

/** Movimiento mínimo para decidir si se sube o se baja. */
const UMBRAL = 8;

/** En la lectura, la barra se esconde al bajar y vuelve al subir o al llegar al final. */
export function useBajando(activo: boolean): boolean {
  const [bajando, setBajando] = useState(false);
  useEffect(() => {
    setBajando(false);
    if (!activo) return;
    let previo = scrollY;
    const alMover = (): void => {
      const alFinal = innerHeight + scrollY >= document.documentElement.scrollHeight - UMBRAL;
      if (alFinal || scrollY <= UMBRAL) setBajando(false);
      else if (Math.abs(scrollY - previo) < UMBRAL) return;
      else setBajando(scrollY > previo);
      previo = scrollY;
    };
    addEventListener('scroll', alMover, { passive: true });
    return () => removeEventListener('scroll', alMover);
  }, [activo]);
  return bajando;
}

const ESCRIBE = 'input:not([type=checkbox], [type=range], [type=file]), textarea';
const enTactil = (): boolean => matchMedia('(pointer: coarse)').matches;

/** El teclado del celular está abierto: se escribe en un campo o la zona visible se encogió. */
export function useTeclado(): boolean {
  const [abierto, setAbierto] = useState(false);
  useEffect(() => {
    const medir = (): void => {
      const escribiendo = document.activeElement?.matches(ESCRIBE) ?? false;
      setAbierto(escribiendo && enTactil());
    };
    // Al cerrar el teclado sin salir del campo, la zona visible recupera su alto.
    const vista = window.visualViewport;
    const alCambiar = (): void => {
      if (vista && vista.scale === 1 && vista.height > innerHeight * 0.85) setAbierto(false);
      else medir();
    };
    const alSalir = (): void => void setTimeout(medir);
    addEventListener('focusin', medir);
    addEventListener('focusout', alSalir);
    vista?.addEventListener('resize', alCambiar);
    return () => {
      removeEventListener('focusin', medir);
      removeEventListener('focusout', alSalir);
      vista?.removeEventListener('resize', alCambiar);
    };
  }, []);
  return abierto;
}

/** Tinte del degradado: `materia`, `progreso` o `solido`. Al salir vuelve al neutro. */
export function useTinte(tinte: string | undefined): void {
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    if (tinte) dataset.tinte = tinte;
    else delete dataset.tinte;
    return () => void delete dataset.tinte;
  }, [tinte]);
}
