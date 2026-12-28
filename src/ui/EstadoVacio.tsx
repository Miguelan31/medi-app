import type { ComponentChildren } from 'preact';
import './estado-vacio.css';

interface Props {
  titulo: string;
  children: ComponentChildren;
  accion?: ComponentChildren;
}

/** Explica qué aparecerá aquí y cuál es el siguiente paso. */
export const EstadoVacio = ({ titulo, children, accion }: Props) => (
  <div class="estado-vacio">
    <h2>{titulo}</h2>
    <p class="secundario">{children}</p>
    {accion}
  </div>
);
