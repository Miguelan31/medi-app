import { useLayoutEffect, useRef } from 'preact/hooks';
import { milisegundos } from '../transicion.ts';

export interface FilaParte { id: string; titulo: string; href: string; leida: boolean }

interface Props {
  partes: FilaParte[];
  /** La que se está leyendo o la que toca. */
  actual?: string | undefined;
  /** Con ella, tocar no sigue el enlace: quien la usa decide cuándo. */
  alElegir?: (href: string) => void;
}

/** Partes de un tema con su estado. */
export const ListaPartes = ({ partes, actual, alElegir }: Props) => (
  <ol class="partes">
    {partes.map((p, i) => (
      <li key={p.id}>
        <a href={p.href} {...(p.id === actual && { 'aria-current': 'page' as const })}
          onClick={alElegir && ((e) => { e.preventDefault(); alElegir(p.href); })}>
          <span class="parte-orden" data-leida={p.leida || undefined}>{p.leida ? <><span aria-hidden="true">✓</span><span class="solo-lector">Leída. </span></> : i + 1}</span>
          <span class="parte-titulo">{p.titulo}</span>
        </a>
      </li>
    ))}
  </ol>
);

/** Dónde quedó la marca. La página se vuelve a crear en cada parte, y así puede salir desde ahí. */
let ultima: { tema: string; lugar: number } | undefined;

/** Un tramo por parte y una marca que se desliza hasta la que se está leyendo. El texto que lo acompaña dice lo mismo. */
export const Tramos = ({ partes, actual }: Pick<Props, 'partes' | 'actual'>) => {
  const lugar = partes.findIndex((p) => p.id === actual);
  const marca = useRef<HTMLElement>(null);
  const tema = partes[0]?.href ?? '';
  useLayoutEffect(() => {
    const el = marca.current;
    if (el && ultima?.tema === tema && ultima.lugar !== lugar && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const estilo = getComputedStyle(el);
      const desde = `translateX(calc(${ultima.lugar} * (100% + ${estilo.getPropertyValue('--e1')})))`;
      el.animate({ transform: [desde, estilo.transform] }, { duration: milisegundos(estilo.getPropertyValue('--normal')), easing: estilo.getPropertyValue('--curva') });
    }
    ultima = { tema, lugar };
  }, [tema, lugar]);
  return (
  <div class="tramos" style={{ '--partes': partes.length }} role="img" aria-label={`${partes.filter((p) => p.leida).length} de ${partes.length} partes leídas`}>
    {partes.map((p) => <span key={p.id} data-leido={p.leida || undefined} />)}
    {lugar >= 0 && <i ref={marca} style={{ '--lugar': lugar }} />}
  </div>
  );
};
