import type { ComponentProps } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { Figura } from './Figura.tsx';

type Componente = typeof Figura;

let cargada: { Figura: Componente } | undefined;

/** Descarga el código de las gráficas una sola vez. */
export async function precargarFiguras(): Promise<{ Figura: Componente }> {
  return (cargada ??= await import('./Figura.tsx'));
}

/** Guarda el sitio de la gráfica mientras llega su código. Sin él, quedan los textos y el resto de la lección. */
export function FiguraDiferida(props: ComponentProps<Componente>) {
  const [pieza, setPieza] = useState(cargada);
  const [fallo, setFallo] = useState(false);
  useEffect(() => {
    if (cargada) return;
    let activo = true;
    precargarFiguras().then((m) => activo && setPieza(m), () => activo && setFallo(true));
    return () => void (activo = false);
  }, []);
  if (pieza) return <pieza.Figura {...props} />;
  const { titulo, leer, practica } = props.grafica;
  return (
    <figure class="figura-espera">
      <figcaption><strong>{titulo}</strong></figcaption>
      {fallo ? <p>No pudimos cargar esta gráfica. Vuelve a abrir la lección con internet. {practica}</p> : <p>{leer}</p>}
    </figure>
  );
}
