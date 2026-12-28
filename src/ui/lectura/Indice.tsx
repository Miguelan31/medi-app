import { Desplegable } from '../Desplegable.tsx';

interface Apartado {
  id: string;
  titulo: string;
}
interface Props {
  apartados: Apartado[];
  activo: string | undefined;
  alElegir: (id: string) => void;
}

function Lista({ apartados, activo, alElegir }: Props) {
  return (
    <ol class="indice-lista">
      {apartados.map((a) => (
        <li key={a.id}>
          <button type="button" {...(a.id === activo && { 'aria-current': 'location' as const })}
            onClick={(e) => {
              // En celular, elegir un apartado cierra el índice.
              e.currentTarget.closest('details')?.removeAttribute('open');
              alElegir(a.id);
            }}>
            {a.titulo}
          </button>
        </li>
      ))}
    </ol>
  );
}

/** Fijo al lado del texto en computador; plegable en celular. CSS muestra solo uno. */
export const Indice = (props: Props) => (
  <>
    <nav class="indice-lateral" aria-label="En esta lección"><p>En esta lección</p><Lista {...props} /></nav>
    <Desplegable clase="indice-plegable" titulo="En esta lección"><Lista {...props} /></Desplegable>
  </>
);
