import type { ComponentProps } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { Figura } from './Figura.tsx';

type Componente = typeof Figura;

/** Guarda el sitio de la gráfica mientras llega su código. Sin él, quedan los textos y el resto de la lección. */
export function FiguraDiferida(props: ComponentProps<Componente>) {
  const [pieza, setPieza] = useState<{ Figura: Componente }>();
  const [fallo, setFallo] = useState(false);
  useEffect(() => {
    let activo = true;
    import('./Figura.tsx').then((m) => activo && setPieza({ Figura: m.Figura }), () => activo && setFallo(true));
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
