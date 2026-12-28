import type { ComponentChildren } from 'preact';

/** Título de cada pantalla. Recibe el foco al navegar (ver src/app.tsx). */
export const TituloPagina = ({ children }: { children: ComponentChildren }) => <h1 tabIndex={-1}>{children}</h1>;
