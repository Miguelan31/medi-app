interface Props {
  pregunta: string;
  atajos: number[];
  unidad: string;
  desde: number;
  hasta: number;
  valor: number;
  alElegir: (valor: number) => void;
}

/** Un número grande que se cambia deslizando o con ejemplos. */
export const ElegirValor = ({ pregunta, atajos, unidad, desde, hasta, valor, alElegir }: Props) => (
  <div class="elegir-valor" role="group" aria-label={pregunta}>
    <p aria-hidden="true"><span>{pregunta}</span><span class="elegir-numero"><strong>{valor}</strong> {unidad}</span></p>
    <input type="range" min={desde} max={hasta} value={valor} aria-label={pregunta} aria-valuetext={`${valor} ${unidad}`} onInput={(e) => alElegir(Number(e.currentTarget.value))} />
    <div class="elegir-atajos">
      <span class="secundario">Prueba con</span>
      {atajos.map((a) => <button key={a} type="button" aria-label={`${a} ${unidad}`} aria-pressed={a === valor} onClick={() => alElegir(a)}>{a}</button>)}
    </div>
  </div>
);
