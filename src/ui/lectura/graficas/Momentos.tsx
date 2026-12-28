import { textoEstado, type Momento, type Serie } from '../../../data/grafica.ts';

interface Props {
  id: string;
  momentos: Momento[];
  series: Serie[];
  paso: number;
  alElegir: (paso: number) => void;
}

const describir = (m: Momento, series: Serie[]): string =>
  [m.nombre, ...series.map((s) => `${s.nombre}: ${textoEstado(s, m.estados[s.id]?.estado)}`)].join('. ');

/** Cerca de los bordes, el nombre se alinea con ellos para no salirse. */
const lado = (i: number, total: number): string => (i < total / 3 ? 'inicio' : i >= (total * 2) / 3 ? 'fin' : 'centro');

/** Un punto por momento, bajo el dibujo. Son botones de opción: las flechas del teclado pasan de uno a otro. */
export const Momentos = ({ id, momentos, series, paso, alElegir }: Props) => (
  <fieldset class="momentos">
    <legend class="solo-lector">Momento del ciclo</legend>
    {momentos.map((m, i) => (
      <label key={m.nombre}>
        <input type="radio" name={`${id}-momento`} checked={i === paso} aria-label={describir(m, series)} onChange={() => alElegir(i)} />
        <span class="momento-punto">{i + 1}</span>
      </label>
    ))}
    <span class={`momento-nombre momento-${lado(paso, momentos.length)}`} style={{ '--centro': (paso + 0.5) / momentos.length }} aria-hidden="true">
      {momentos[paso]?.nombre}
    </span>
  </fieldset>
);
