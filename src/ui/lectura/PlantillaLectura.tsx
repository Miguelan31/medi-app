import type { ComponentChildren, Ref } from 'preact';
import './lectura.css';

interface Props {
  materia: string;
  volver: ComponentChildren;
  encabezado: ComponentChildren;
  indice: ComponentChildren;
  children: ComponentChildren;
  /** Barra de avance: quien la usa mueve su `scaleX`. */
  barra: Ref<HTMLDivElement>;
  texto: Ref<HTMLElement>;
}

/** Distribución de la pantalla de lectura. No conoce los datos ni cómo se guardan. */
export const PlantillaLectura = ({ materia, volver, encabezado, indice, children, barra, texto }: Props) => (
  <div class="lectura-pagina" data-materia={materia}>
    <div class="lectura-barra" aria-hidden="true"><div ref={barra} /></div>
    <div class="lectura-volver">{volver}</div>
    <article ref={texto} class="hoja">
      <header class="hoja-encabezado">{encabezado}</header>
      {children}
    </article>
    <div class="lectura-indice">{indice}</div>
  </div>
);

interface ApartadoProps {
  id: string;
  titulo: string;
  children: ComponentChildren;
}

export const Apartado = ({ id, titulo, children }: ApartadoProps) => (
  <section class="apartado" data-seccion={id}>
    <h2 tabIndex={-1}>{titulo}</h2>
    {children}
  </section>
);
