import type { ComponentChildren } from 'preact';
import { useRef } from 'preact/hooks';
import './desplegable.css';

interface Props {
  titulo: ComponentChildren;
  clase: string;
  /** Se pone en lo que se pulsa, para poder llevar el foco ahí. */
  id?: string;
  /** Cómo aparece. Después manda quien lo usa. */
  abierto?: boolean;
  alCambiar?: (abierto: boolean) => void;
  children: ComponentChildren;
}

/** Lo abre de una vez, sin animar: para llevar a alguien a su contenido o para imprimir. */
export function abrirYa(detalles: HTMLDetailsElement): void {
  detalles.open = true;
  // Sin estas marcas, una animación a medias termina aquí y ya no lo cierra.
  for (const marca of ['data-cerrando', 'data-moviendo']) detalles.removeAttribute(marca);
  detalles.querySelector<HTMLElement>('.desplegable-caja')?.style.removeProperty('height');
}

/** `details` nativo que abre y cierra animando su alto, para que lo de abajo no salte. */
export function Desplegable({ titulo, clase, id, abierto = false, alCambiar, children }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const turno = useRef(0);
  const inicial = useRef(abierto).current;
  const alPulsar = (e: MouseEvent): void => {
    const contenido = caja.current;
    const detalles = contenido?.closest('details');
    if (!contenido || !detalles) return;
    e.preventDefault();
    const mio = ++turno.current;
    const cierra = detalles.open && !detalles.hasAttribute('data-cerrando');
    // Parte de donde esté, también si se pulsa a mitad de la animación.
    const alto = detalles.open ? contenido.getBoundingClientRect().height : 0;
    detalles.open = true;
    // Solo se anima lo que cabe en la pantalla: una lista de 3000 px pasaría entera en uno o dos cuadros.
    const visible = Math.max(0, innerHeight - contenido.getBoundingClientRect().top);
    contenido.style.height = `${Math.min(alto, visible)}px`;
    detalles.toggleAttribute('data-cerrando', cierra);
    detalles.toggleAttribute('data-moviendo', true);
    contenido.getBoundingClientRect();
    contenido.style.height = `${cierra ? 0 : Math.min(contenido.scrollHeight, visible)}px`;
    void Promise.allSettled(contenido.getAnimations().map((a) => a.finished)).then(() => {
      if (mio !== turno.current || !detalles.hasAttribute('data-moviendo')) return;
      if (cierra) detalles.open = false;
      contenido.style.height = '';
      for (const marca of ['data-cerrando', 'data-moviendo']) detalles.removeAttribute(marca);
    });
  };
  return (
    <details class={clase} open={inicial} onToggle={(e) => alCambiar?.(e.currentTarget.open)}>
      <summary id={id} onClick={alPulsar}>{titulo}</summary>
      <div ref={caja} class="desplegable-caja"><div class={`${clase}-contenido`}>{children}</div></div>
    </details>
  );
}
