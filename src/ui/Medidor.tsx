import type { ComponentChildren } from 'preact';
import type { Cuenta } from '../data/avance.ts';
import { parte } from '../data/avance.ts';
import './medidor.css';

interface Props {
  nombre: ComponentChildren;
  cuenta: Cuenta;
  /** Dorado para lecciones completadas; tinta para lo demás. */
  tono?: 'dorado' | 'tinta';
}

/** Nombre, barra y "3 de 13". La barra es un refuerzo: el dato está en el texto. */
export const Medidor = ({ nombre, cuenta, tono = 'tinta' }: Props) => (
  <li class="medidor">
    <span class="medidor-nombre">{nombre}</span>
    <span class="medidor-barra" aria-hidden="true">
      <span class={`medidor-${tono}`} style={{ width: `${parte(cuenta) * 100}%` }} />
    </span>
    <span class="medidor-dato">{cuenta.hechas} de {cuenta.total}</span>
  </li>
);
