export interface FilaParte { id: string; titulo: string; href: string; leida: boolean; dibujos: number }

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
          {p.dibujos > 0 && <span class="parte-dibujos">{p.dibujos} {p.dibujos === 1 ? 'dibujo' : 'dibujos'}</span>}
        </a>
      </li>
    ))}
  </ol>
);

/** Un tramo por parte. El texto que lo acompaña dice lo mismo. */
export const Tramos = ({ partes, actual }: Pick<Props, 'partes' | 'actual'>) => (
  <div class="tramos" role="img" aria-label={`${partes.filter((p) => p.leida).length} de ${partes.length} partes leídas`}>
    {partes.map((p) => <span key={p.id} data-estado={p.leida ? 'leida' : p.id === actual ? 'actual' : undefined} />)}
  </div>
);
