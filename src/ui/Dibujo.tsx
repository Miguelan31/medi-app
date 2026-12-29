import { DIBUJO, ENCUADRE, ESENCIALES } from './dibujos.ts';

interface Props {
  /** Parte dorada, de 0 a 1. */
  avance: number;
  /** Si se indica, lo dorado desde aquí hasta `avance` se dibuja una vez. */
  desde?: number | undefined;
  /** Menos trazos, para tamaños pequeños. */
  simple?: boolean;
}

/** Tiempo total del tramo nuevo; su valor está en tokens.css. */
const TOTAL = 'var(--dibujar)';
const limitar = (n: number): number => Math.max(0, Math.min(1, n));

/** Dibujo en relieve. El dorado cubre, trazo a trazo, la misma proporción de su longitud total. */
export function Dibujo({ avance, desde = avance, simple = false }: Props) {
  const trazos = simple ? DIBUJO.filter((_, i) => ESENCIALES.includes(i)) : DIBUJO;
  const total = trazos.reduce((suma, [, largo]) => suma + largo, 0);
  const nuevo = (avance - desde) * total;
  let previo = 0;
  return (
    <svg class="dibujo" viewBox={ENCUADRE} aria-hidden="true">
      <g class="relieve">{trazos.map(([d]) => <path key={d} d={d} />)}</g>
      {trazos.map(([d, largo]) => {
        const inicio = limitar((desde * total - previo) / largo);
        const fin = limitar((avance * total - previo) / largo);
        const espera = Math.max(0, previo - desde * total);
        previo += largo;
        if (fin <= 0) return null;
        const animado = fin > inicio;
        return (
          <path key={d} d={d} class={`estampa${animado ? ' estampa-nueva' : ''}`} pathLength={100}
            stroke-dasharray={fin < 1 ? `${fin * 100} 200` : undefined}
            style={animado ? {
              '--inicio': inicio * 100, '--fin': fin * 100, '--visible': inicio > 0 ? 1 : 0,
              animationDuration: `calc(${TOTAL} * ${((fin - inicio) * largo) / nuevo})`,
              animationDelay: `calc(${TOTAL} * ${espera / nuevo})`,
            } : undefined} />
        );
      })}
    </svg>
  );
}
