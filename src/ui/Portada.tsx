import { MATERIA, nombreNivel, type NivelId } from '../data/materias.ts';
import { Dibujo } from './Dibujo.tsx';
import './portada.css';

interface Props {
  nivel: NivelId;
  /** Lecciones completadas del nivel, de 0 a 1. */
  avance?: number | undefined;
  /** Avance anterior: el tramo nuevo se dibuja una vez. */
  desde?: number | undefined;
  /** `mini` muestra solo el dibujo, para listas. */
  tamano?: 'normal' | 'mini';
  /** Sin rótulo cuando el nombre ya está escrito al lado. */
  rotulo?: boolean;
}

/** Tomo encuadernado. Es decorativo: el nombre y el avance deben estar también como texto. */
export function Portada({ nivel, avance = 0, desde, tamano = 'normal', rotulo = tamano === 'normal' }: Props) {
  return (
    <span class={`tomo tomo-${tamano}${rotulo ? '' : ' tomo-sin-rotulo'}`} data-nivel={nivel} aria-hidden="true">
      {avance >= 1 && <span class={`marco-dorado${desde !== undefined && desde < 1 ? ' marco-nuevo' : ''}`} />}
      <Dibujo avance={avance} desde={desde} simple={tamano === 'mini'} />
      {rotulo && <span class="rotulo"><small>{MATERIA.nombre}</small>{nombreNivel(nivel)}</span>}
    </span>
  );
}
