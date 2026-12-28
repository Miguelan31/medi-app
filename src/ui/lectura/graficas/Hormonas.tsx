import { textoEstado, type Estado, type Momento, type Serie } from '../../../data/grafica.ts';

/** Hacia un tope: nivel alto o bajo. En diagonal: está cambiando. */
const FLECHAS: Record<Estado, string> = {
  alta: 'M2 1.5h8M6 11V4M3 7l3-3 3 3',
  baja: 'M2 10.5h8M6 1v7M3 5l3 3 3-3',
  ascenso: 'M2.5 9.5l7-7M4 2.5h5.5V8',
  descenso: 'M2.5 2.5l7 7M9.5 4v5.5H4',
};

interface Props {
  series: Serie[];
  visibles: string[];
  momento: Momento;
  alCambiar: (serie: string) => void;
}

/** Cada botón muestra u oculta una curva y dice cómo está esa hormona en el momento elegido. */
export const Hormonas = ({ series, visibles, momento, alCambiar }: Props) => (
  <div class="hormonas" role="group" aria-label="Mostrar u ocultar hormonas">
    {series.map((s) => {
      const estado = momento.estados[s.id]?.estado;
      return (
        <button key={s.id} type="button" class={`hormona serie-borde-${s.estilo}`} aria-pressed={visibles.includes(s.id)}
          aria-label={`${s.nombre}, ${textoEstado(s, estado)}`} onClick={() => alCambiar(s.id)}>
          <strong class={`serie-texto-${s.estilo}`}>{s.nombre}</strong>
          <span>
            {estado && <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d={FLECHAS[estado]} /></svg>}
            {textoEstado(s, estado, true)}
          </span>
        </button>
      );
    })}
  </div>
);
