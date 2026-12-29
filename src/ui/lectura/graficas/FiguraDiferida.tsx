import type { ComponentProps } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { Figura, FiguraPregunta } from './Figura.tsx';

interface Piezas {
  Figura: typeof Figura;
  FiguraPregunta: typeof FiguraPregunta;
}

let cargada: Piezas | undefined;

/** Descarga el código de las gráficas una sola vez. */
export async function precargarFiguras(): Promise<Piezas> {
  return (cargada ??= await import('./Figura.tsx'));
}

function usePiezas() {
  const [pieza, setPieza] = useState(cargada);
  const [fallo, setFallo] = useState(false);
  useEffect(() => {
    if (cargada) return;
    let activo = true;
    precargarFiguras().then((m) => activo && setPieza(m), () => activo && setFallo(true));
    return () => void (activo = false);
  }, []);
  return { pieza, fallo };
}

/** Guarda el sitio de la gráfica mientras llega su código. Sin él, quedan los textos y el resto de la lección. */
export function FiguraDiferida(props: ComponentProps<Piezas['Figura']>) {
  const { pieza, fallo } = usePiezas();
  if (pieza) return <pieza.Figura {...props} />;
  const { titulo, leer, practica } = props.grafica;
  return (
    <figure class="figura-espera">
      <figcaption><strong>{titulo}</strong></figcaption>
      {fallo ? <p>No pudimos cargar esta gráfica. Vuelve a abrir la lección con internet. {practica}</p> : <p>{leer}</p>}
    </figure>
  );
}

/** Igual, para la gráfica de una pregunta: sin su código queda la descripción, que basta para responder. */
export function PreguntaDiferida(props: ComponentProps<Piezas['FiguraPregunta']>) {
  const { pieza, fallo } = usePiezas();
  if (pieza) return <pieza.FiguraPregunta {...props} />;
  return <p class="figura-pregunta-espera">{fallo && props.vista.descripcion}</p>;
}
