import type { ComponentChildren } from 'preact';
import type { GraficaRangos } from '../../../data/grafica.ts';

type Rango = GraficaRangos['rangos'][number];

interface Props {
  grafica: GraficaRangos;
  /** Un círculo con el número lo marca sobre cada barra. */
  valor?: number | undefined;
  cita?: (rango: Rango) => ComponentChildren;
  alLado?: (rango: Rango) => ComponentChildren;
}

const coma = (n: number): string => String(n).replace('.', ',');

/** Los rangos dibujados en una misma escala. */
export function Barras({ grafica: { eje, rangos, unidad }, valor, cita, alLado }: Props) {
  const parte = (v: number): number => ((v - eje.desde) / (eje.hasta - eje.desde)) * 100;
  const en = (v: number): string => `${parte(v)}%`;
  return (
    <div class="rangos">
      {rangos.map((r, i) => (
        <div key={r.id} class="rango">
          <p class="rango-nombre">
            <span><strong>{r.nombre}</strong>{'\u2060'}{cita?.(r)}</span>
            {alLado?.(r)}
            {r.promedio !== undefined && <span>promedio {coma(r.promedio)} {unidad}</span>}
          </p>
          <span class="rango-pista" aria-hidden="true">
            <span class="rango-barra" data-cinta={i % 2 ? 'verde' : 'rosa'} style={{ left: en(r.desde), right: `calc(100% - ${en(r.hasta)})` }} />
            {r.promedio !== undefined && <span class="rango-promedio" style={{ left: en(r.promedio) }} />}
            {valor !== undefined && <span class="rango-ejemplo" style={{ '--en': parte(valor) }}><b>{valor}</b></span>}
            {[r.desde, r.hasta].map((v) => <span key={v} class="rango-extremo" style={{ left: en(v) }}>{v}</span>)}
          </span>
        </div>
      ))}
      <div class="rango-eje" aria-hidden="true">{eje.marcas.map((m) => <span key={m} style={{ left: en(m) }}>{m}</span>)}</div>
      <p class="rango-unidad" aria-hidden="true">{unidad}</p>
    </div>
  );
}
