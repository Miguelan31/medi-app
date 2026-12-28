import type { Materia } from '../data/materias.ts';
import { Dibujo } from './Dibujo.tsx';
import './portada.css';

interface Props {
  materia: Materia;
  /** Parte recordada, de 0 a 1. */
  avance?: number | undefined;
  /** `mini` muestra solo el dibujo, para listas. */
  tamano?: 'normal' | 'mini';
}

/** Tomo encuadernado. Es decorativo: el nombre debe estar también como texto o etiqueta. */
export function Portada({ materia, avance = 0, tamano = 'normal' }: Props) {
  return (
    <span class={`tomo tomo-${tamano}`} data-materia={materia.id} aria-hidden="true">
      <span class="cubierta">
        <Dibujo materia={materia.id} porcentaje={avance * 100} />
        {tamano === 'normal' && <span class="rotulo">{materia.nombre}</span>}
      </span>
    </span>
  );
}
