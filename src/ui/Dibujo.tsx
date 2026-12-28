import type { MateriaId } from '../data/materias.ts';
import { DIBUJOS, ESENCIALES } from './dibujos.ts';

interface Props {
  materia: MateriaId;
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
export function Dibujo({ materia, avance, desde = avance, simple = false }: Props) {
  const todos = DIBUJOS[materia];
  const trazos = simple ? ESENCIALES[materia].flatMap((i) => todos[i] ? [todos[i]] : []) : todos;
  const total = trazos.reduce((suma, [, largo]) => suma + largo, 0);
  const nuevo = (avance - desde) * total;
  let previo = 0;
  return (
    <svg class="dibujo" viewBox="0 0 100 100" aria-hidden="true">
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
