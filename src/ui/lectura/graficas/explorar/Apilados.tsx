import type { ComponentChildren } from 'preact';

/** Todos los textos ocupan el mismo sitio y solo se ve uno: el alto es el del más largo y lo de abajo no se mueve. */
export const Apilados = ({ textos, visto }: { textos: ComponentChildren[]; visto: number }) => (
  <div class="escena-textos" aria-live="polite">
    {textos.map((t, i) => <div key={i} data-visto={i === visto || undefined}>{t}</div>)}
  </div>
);
