import { useEffect, useRef } from 'preact/hooks';
import './ilustracion.css';

/** Figura fija de un tema. El `viewBox` reserva su espacio y el dibujo se carga al acercarse; los nombres son texto. */
export function Ilustracion({ svg, pie }: { svg: string; pie: string }) {
  const marco = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dibujo = marco.current?.querySelector<SVGImageElement>('image[data-href]');
    if (!dibujo) return;
    const cargar = (): void => {
      dibujo.setAttribute('href', `${import.meta.env.BASE_URL}${dibujo.dataset.href}`);
      soltar();
    };
    const vigia = new IntersectionObserver((vistas) => { if (vistas.some((v) => v.isIntersecting)) cargar(); }, { rootMargin: '150% 0px' });
    const soltar = (): void => {
      vigia.disconnect();
      removeEventListener('beforeprint', cargar);
    };
    vigia.observe(dibujo.ownerSVGElement ?? dibujo);
    addEventListener('beforeprint', cargar);
    return soltar;
  }, [svg]);
  return (
    // El SVG es un archivo propio del repositorio; su <title> es el texto alternativo.
    <figure class="ilustracion">
      <div ref={marco} dangerouslySetInnerHTML={{ __html: svg }} />
      <figcaption>{pie}</figcaption>
    </figure>
  );
}
