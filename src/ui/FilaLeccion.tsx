import type { FichaLeccion } from '../data/contenido.ts';
import './fila-leccion.css';

interface Props {
  leccion: FichaLeccion;
  /** Contexto adicional, por ejemplo la materia en el buscador. */
  detalle?: string;
  /** Sin `href` la fila solo informa. La lectura llega en la fase 2. */
  href?: string;
}

export function FilaLeccion({ leccion, detalle, href }: Props) {
  const datos = [detalle, `${leccion.minutos} min`].filter(Boolean).join(' · ');
  const contenido = (
    <>
      <span class="fila-orden" aria-hidden="true">{leccion.orden}</span>
      <span class="fila-texto">
        <span class="fila-titulo">{leccion.titulo}</span>
        <span class="secundario">{datos}</span>
      </span>
    </>
  );
  return <li>{href ? <a class="fila" href={href}>{contenido}</a> : <div class="fila">{contenido}</div>}</li>;
}
