import type { ComponentChildren } from 'preact';
import { useRef } from 'preact/hooks';
import { useAlto } from './flotante.ts';
import './barra-accion.css';

/** Acción principal de una pregunta. En celular flota abajo y sustituye al menú; en computador va en su sitio. */
export function BarraAccion({ children }: { children: ComponentChildren }) {
  const barra = useRef<HTMLDivElement>(null);
  useAlto(barra, '--alto-flotante');
  return <div ref={barra} class="barra-accion vidrio" data-flota="abajo">{children}</div>;
}
