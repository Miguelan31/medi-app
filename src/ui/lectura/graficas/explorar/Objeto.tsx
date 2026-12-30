/** Cada dibujo va aparte y solo se descarga el que se ve. */
const RUTAS = import.meta.glob<string>('../objetos/*.webp', { eager: true, query: '?url&no-inline', import: 'default' });

/** Un dibujo compartido. Su nombre siempre está escrito al lado. */
export const Objeto = ({ nombre }: { nombre: string }) => (
  <img class="objeto" src={RUTAS[`../objetos/${nombre}.webp`]} alt="" width="560" height="560" loading="lazy" decoding="async" draggable={false} />
);
