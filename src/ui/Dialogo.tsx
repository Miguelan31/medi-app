import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import './dialogo.css';

interface Props {
  titulo: string;
  children: ComponentChildren;
  onCerrar: () => void;
}

/** Ventana modal nativa: el navegador retiene el foco y la cierra con Escape. */
export function Dialogo({ titulo, children, onCerrar }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const anterior = document.activeElement;
    ref.current?.showModal();
    return () => {
      if (anterior instanceof HTMLElement) anterior.focus();
    };
  }, []);
  return (
    <dialog ref={ref} class="dialogo entra" aria-labelledby="dialogo-titulo" onClose={onCerrar}>
      <h2 id="dialogo-titulo">{titulo}</h2>
      {children}
    </dialog>
  );
}
