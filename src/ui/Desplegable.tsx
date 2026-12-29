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
    contenido.style.height = `${detalles.open ? contenido.getBoundingClientRect().height : 0}px`;
    detalles.open = true;
    detalles.toggleAttribute('data-cerrando', cierra);
    detalles.toggleAttribute('data-moviendo', true);
    contenido.getBoundingClientRect();
    contenido.style.height = `${cierra ? 0 : contenido.scrollHeight}px`;
    void Promise.allSettled(contenido.getAnimations().map((a) => a.finished)).then(() => {
      if (mio !== turno.current) return;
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
