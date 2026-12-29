import { nombreNivel, type NivelId } from '../data/materias.ts';
import { Dibujo } from './Dibujo.tsx';
import './portada.css';

interface Props {
  nivel: NivelId;
  /** Lecciones completadas del nivel, de 0 a 1. */
  avance?: number | undefined;
  /** Avance anterior: el tramo nuevo se dibuja una vez. */
  desde?: number | undefined;
  /** `mini` muestra solo el dibujo, sin nombre, para listas. */
  tamano?: 'normal' | 'mini';
}

/** Tomo encuadernado, con el nombre de su nivel en la letra de las portadas. Es decorativo: el nombre y el avance deben estar también como texto. */
export function Portada({ nivel, avance = 0, desde, tamano = 'normal' }: Props) {
  return (
    <span class={`tomo tomo-${tamano}`} data-nivel={nivel} aria-hidden="true">
      {avance >= 1 && <span class={`marco-dorado${desde !== undefined && desde < 1 ? ' marco-nuevo' : ''}`} />}
      <Dibujo avance={avance} desde={desde} simple={tamano === 'mini'} />
      {tamano === 'normal' && <span class="rotulo">{nombreNivel(nivel)}</span>}
    </span>
  );
}
