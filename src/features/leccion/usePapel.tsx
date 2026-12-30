import { render } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import type { FichaPublicada } from '../../data/contenido.ts';
import type { Leccion } from '../../data/leccion.ts';
import type { Parte } from '../../data/partes.ts';
import { abrirYa } from '../../ui/Desplegable.tsx';
import { ListaFuentes } from '../../ui/lectura/ListaFuentes.tsx';
import { Trozos } from '../../ui/lectura/Trozos.tsx';

/** El tema entero y seguido, solo para el papel. Se dibuja al imprimir, desde cualquiera de sus pantallas, y después se quita. */
export function usePapel(ficha: FichaPublicada, leccion: Leccion, partes: Parte[]) {
  const papel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const quitar = (): void => void (papel.current && render(null, papel.current));
    const poner = (): void => {
      if (!papel.current) return;
      render((
        <>
          <p class="papel-titulo">{ficha.titulo}</p>
          {partes.map((p) => (
            <section key={p.id} class="papel-parte">
              <h1>{p.titulo}</h1>
              <Trozos bloques={p.bloques} fuentes={leccion.fuentes} alCitar={() => undefined} />
            </section>
          ))}
          <section class="papel-parte"><h1>Fuentes</h1><ListaFuentes fuentes={leccion.fuentes} /></section>
        </>
      ), papel.current);
      papel.current.querySelectorAll('image[data-href]').forEach((i) => i.setAttribute('href', `${import.meta.env.BASE_URL}${i.getAttribute('data-href')}`));
      // En papel no se toca nada: las láminas salen abiertas y sus dibujos se piden ya.
      papel.current.querySelectorAll<HTMLDetailsElement>('.figura-junto').forEach(abrirYa);
      papel.current.querySelectorAll('img').forEach((i) => i.setAttribute('loading', 'eager'));
    };
    addEventListener('beforeprint', poner);
    addEventListener('afterprint', quitar);
    return () => {
      removeEventListener('beforeprint', poner);
      removeEventListener('afterprint', quitar);
    };
  }, [leccion]);
  return <div ref={papel} class="lectura-papel" />;
}
