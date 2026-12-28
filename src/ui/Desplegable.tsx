import type { ComponentChildren } from 'preact';
import { useRef } from 'preact/hooks';
import './desplegable.css';

interface Props {
  titulo: string;
  clase: string;
  children: ComponentChildren;
}

/** `details` nativo que abre y cierra animando su alto, para que lo de abajo no salte. */
export function Desplegable({ titulo, clase, children }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const turno = useRef(0);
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
    <details class={clase}>
      <summary onClick={alPulsar}>{titulo}</summary>
      <div ref={caja} class="desplegable-caja"><div class={`${clase}-contenido`}>{children}</div></div>
    </details>
  );
}
