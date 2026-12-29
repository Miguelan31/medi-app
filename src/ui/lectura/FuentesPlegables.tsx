import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { abrirYa, Desplegable } from '../Desplegable.tsx';

interface Props {
  cantidad: number;
  /** Nivel del encabezado, que se conserva dentro de la fila para el lector de pantalla. */
  titulo: 'h2' | 'h3';
  rotulo?: string;
  abierto?: boolean;
  alCambiar?: (abierto: boolean) => void;
  children: ComponentChildren;
}

/** Más de estas fuentes seguidas se pliegan. */
export const MAXIMO_A_LA_VISTA = 3;

/** Fila "Fuentes · 20" que abre la lista. Al imprimir sale abierta y después vuelve a como estaba. */
export function FuentesPlegables({ cantidad, titulo: Titulo, rotulo = 'Fuentes', abierto = false, alCambiar, children }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cerrar = false;
    const detalles = (): HTMLDetailsElement | null | undefined => caja.current?.querySelector('details');
    const antes = (): void => {
      const d = detalles();
      if (!d) return;
      cerrar = !d.open || d.hasAttribute('data-cerrando');
      abrirYa(d);
    };
    const despues = (): void => {
      if (cerrar) detalles()?.removeAttribute('open');
      cerrar = false;
    };
    addEventListener('beforeprint', antes);
    addEventListener('afterprint', despues);
    return () => {
      removeEventListener('beforeprint', antes);
      removeEventListener('afterprint', despues);
    };
  }, []);
  return (
    <div ref={caja}>
      <Desplegable clase="fuentes-plegable" abierto={abierto} {...(alCambiar && { alCambiar })} titulo={<Titulo>{rotulo} · {cantidad}</Titulo>}>
        {children}
      </Desplegable>
    </div>
  );
}
