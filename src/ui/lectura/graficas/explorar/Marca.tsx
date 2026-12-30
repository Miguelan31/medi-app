/** Bien o mal, con dibujo además de color. El texto lo pone quien la usa. */
export const Marca = ({ bien }: { bien: boolean }) => (
  <span class="marca-reto" data-bien={bien || undefined} aria-hidden="true">
    <svg viewBox="0 0 12 12" width="14" height="14"><path d={bien ? 'M2 6.5L5 9.5 10.5 3' : 'M2.5 2.5l7 7M9.5 2.5l-7 7'} /></svg>
  </span>
);
