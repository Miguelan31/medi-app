import type { MateriaId } from '../data/materias.ts';

type Trazo = [forma: string, largo: number];
const circulo = (r: number, x = 50): Trazo => [`M${x} ${50 + r}a${r} ${r} 0 1 1 0-${2 * r}a${r} ${r} 0 1 1 0 ${2 * r}`, 2 * Math.PI * r];
/** Arco de huella: dos lados rectos unidos por media circunferencia. */
const arco = (r: number, izquierda: number, base: number, derecha: number): Trazo =>
  [`M${50 - r} ${izquierda}V${base}a${r} ${r} 0 0 1 ${2 * r} 0V${derecha}`, izquierda + derecha - 2 * base + Math.PI * r];
const linea = (x: number, y: number, largo: number): Trazo => [`M${x} ${y}h${largo}`, largo];

/** Trazos de cada materia en un lienzo de 100 × 100, en el orden en que se estampan. */

const TRAZOS: Record<MateriaId, Trazo[]> = {
  'ginecologia-obstetricia': [8, 18, 28, 38, 48].map((r) => circulo(r)),
  'medicina-legal': [
    ['M50 62v26', 26], arco(10, 82, 60, 84), arco(20, 74, 60, 78), arco(30, 70, 58, 72), arco(40, 62, 56, 64),
  ],
  'etica-medica': [circulo(30, 32), circulo(30, 68)],
  'historia-medicina': [
    linea(8, 86, 84), linea(14, 72, 72), linea(8, 58, 84), linea(20, 44, 60), linea(8, 30, 84), linea(26, 16, 48),
  ],
};

/** Dibujo en relieve. El dorado cubre, trazo a trazo, la misma proporción de su longitud total. */
export function Dibujo({ materia, porcentaje = 0 }: { materia: MateriaId; porcentaje?: number | undefined }) {
  const trazos = TRAZOS[materia];
  let dorado = (porcentaje / 100) * trazos.reduce((suma, [, largo]) => suma + largo, 0);
  return (
    <svg class="dibujo" viewBox="0 0 100 100" aria-hidden="true">
      {trazos.map(([d]) => <path key={d} d={d} class="relieve" />)}
      {trazos.map(([d, largo]) => {
        const parte = Math.max(0, Math.min(1, dorado / largo));
        dorado -= largo;
        return parte > 0 && (
          <path key={d} d={d} class="estampa" pathLength={100} stroke-dasharray={`${parte * 100} 101`} />
        );
      })}
    </svg>
  );
}
