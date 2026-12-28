import type { Materia } from '../data/materias.ts';
import { Dibujo } from './Dibujo.tsx';
import './portada.css';

interface Props {
  materia: Materia;
  porcentaje?: number | undefined;
  /** `mini` muestra solo el dibujo, para listas. */
  tamano?: 'normal' | 'mini';
}

/** Tomo encuadernado. Es decorativo: el nombre debe estar también como texto o etiqueta. */
export function Portada({ materia, porcentaje, tamano = 'normal' }: Props) {
  return (
    <span class={`tomo tomo-${tamano}`} data-materia={materia.id} aria-hidden="true">
      <span class="cubierta">
        <Dibujo materia={materia.id} porcentaje={porcentaje} />
        {tamano === 'normal' && <span class="rotulo">{materia.nombre}</span>}
      </span>
    </span>
  );
}
