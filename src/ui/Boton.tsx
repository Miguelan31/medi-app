import type { ComponentChildren } from 'preact';
import './boton.css';

interface Props {
  children: ComponentChildren;
  variante?: 'principal' | 'secundario' | 'texto';
  /** Con `href` es un enlace; sin él, un botón. */
  href?: string;
  onClick?: () => void;
  ocupado?: boolean;
}

export function Boton({ children, variante = 'principal', href, onClick, ocupado = false }: Props) {
  const clase = `boton boton-${variante}`;
  if (href) return <a class={clase} href={href}>{children}</a>;
  // aria-disabled conserva el foco mientras termina la acción.
  return (
    <button type="button" class={clase} aria-disabled={ocupado} onClick={() => !ocupado && onClick?.()}>
      {children}
    </button>
  );
}
