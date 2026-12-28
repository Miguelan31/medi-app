import { textoLecciones, type Cuenta } from '../data/avance.ts';

interface Props {
  completadas: Cuenta;
  /** Se escribe si no está ya a la vista. */
  nivel?: string;
}

/** Acompaña siempre al dorado: el avance nunca se comunica solo con el dibujo. */
export const AvanceNivel = ({ completadas, nivel }: Props) => (
  <span class="avance-nivel">{nivel && `${nivel}: `}{textoLecciones(completadas)}</span>
);
