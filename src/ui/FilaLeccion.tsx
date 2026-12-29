import type { FichaLeccion } from '../data/contenido.ts';
import './fila-leccion.css';

const ESTADOS = { completada: 'Completada', 'en-curso': 'En curso', siguiente: 'Siguiente' } as const;

interface Props {
  leccion: FichaLeccion;
  /** Segunda línea, por ejemplo los minutos. Sin ella, la fila es compacta. */
  detalle?: string | undefined;
  /** Se escribe a la derecha; nunca depende solo del color. */
  estado?: keyof typeof ESTADOS | undefined;
  /** Sin `href` la lección está prevista y la fila solo informa. */
  href?: string | undefined;
}

export function FilaLeccion({ leccion, detalle, estado, href }: Props) {
  const contenido = (
    <>
      <span class="fila-orden">{leccion.orden}</span>
      <span class="fila-texto">
        <span class="fila-titulo">{leccion.titulo}</span>
        {detalle && <span class="secundario">{detalle}</span>}
      </span>
      {estado && <span class={`fila-estado fila-${estado}`}>{ESTADOS[estado]}</span>}
    </>
  );
  return (
    <li class="fila-caja">
      {href ? <a class="fila" href={href}>{contenido}</a> : <div class="fila fila-prevista">{contenido}</div>}
    </li>
  );
}
