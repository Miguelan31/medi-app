import type { ComponentChildren } from 'preact';

interface Props {
  /** Ruta de una tira de cuadros iguales. */
  imagen: string;
  total: number;
  /** El que se ve. */
  en: number;
  numero?: number;
  /** Texto alternativo. Sin él, lo dice lo que está escrito al lado. */
  describe?: string;
  children?: ComponentChildren;
}

/** Un cuadro de la tira. Al cambiar, la tira se desliza. */
export const Cuadro = ({ imagen, total, en, numero, describe = '', children }: Props) => (
  <span class="cuadro">
    <img src={`${import.meta.env.BASE_URL}${imagen}`} alt={describe} loading="lazy" decoding="async" draggable={false}
      style={{ width: `${total * 100}%`, transform: `translateX(${(-100 * en) / total}%)` }} />
    {numero && <span class="cuadro-numero" aria-hidden="true">{numero}</span>}
    {children}
  </span>
);
