import type { MateriaId } from '../data/materias.ts';

/** Trazos de cada materia en un lienzo de 100 × 100, en el orden en que se estampan. */
const circulo = (r: number, x = 50): string => `M${x} ${50 + r}a${r} ${r} 0 1 1 0-${2 * r}a${r} ${r} 0 1 1 0 ${2 * r}`;

const TRAZOS: Record<MateriaId, string[]> = {
  'ginecologia-obstetricia': [8, 18, 28, 38, 48].map((r) => circulo(r)),
  'medicina-legal': [
    'M50 62v26',
    'M40 82V60a10 10 0 0 1 20 0v24',
    'M30 74V60a20 20 0 0 1 40 0v18',
    'M20 70V58a30 30 0 0 1 60 0v14',
    'M10 62v-6a40 40 0 0 1 80 0v8',
  ],
  'etica-medica': [circulo(30, 32), circulo(30, 68)],
  'historia-medicina': ['M8 86h84', 'M14 72h72', 'M8 58h84', 'M20 44h60', 'M8 30h84', 'M26 16h48'],
};

/** Dibujo en relieve que se cubre de dorado, trazo a trazo, según el porcentaje. */
export function Dibujo({ materia, porcentaje = 0 }: { materia: MateriaId; porcentaje?: number | undefined }) {
  const trazos = TRAZOS[materia];
  return (
    <svg class="dibujo" viewBox="0 0 100 100" aria-hidden="true">
      {trazos.map((d) => <path key={d} d={d} class="relieve" />)}
      {trazos.map((d, i) => {
        const parte = Math.max(0, Math.min(1, (porcentaje / 100) * trazos.length - i));
        return parte > 0 && (
          <path key={d} d={d} class="estampa" pathLength={100} stroke-dasharray={`${parte * 100} 101`} />
        );
      })}
    </svg>
  );
}
