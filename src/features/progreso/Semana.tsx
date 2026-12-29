import { fechaDe } from '../../data/dia.ts';
import type { Semana as Datos } from '../../data/actividad.ts';

const nombre = (dia: string, weekday: 'short' | 'long'): string =>
  fechaDe(dia).toLocaleDateString('es-CO', { weekday, timeZone: 'UTC' }).replace('.', '');

/** Una barra por día: cuántas preguntas se respondieron. */
function Barras({ dias }: Pick<Datos, 'dias'>) {
  const mayor = Math.max(1, ...dias.map((d) => d.preguntas));
  return (
    <figure>
      <ol class="barras">
        {dias.map(({ dia, preguntas }, i) => (
          <li key={dia} data-vacio={!preguntas || undefined} aria-current={i === dias.length - 1 ? 'date' : undefined}>
            <span class="barras-valor">{preguntas}<span class="solo-lector"> {preguntas === 1 ? 'pregunta' : 'preguntas'} el {nombre(dia, 'long')}</span></span>
            <span class="barras-hueco" aria-hidden="true"><i style={{ height: `${(preguntas / mayor) * 100}%`, '--i': i }} /></span>
            <span class="barras-dia" aria-hidden="true">{nombre(dia, 'short')}</span>
          </li>
        ))}
      </ol>
      <figcaption class="secundario">Preguntas respondidas cada día.</figcaption>
    </figure>
  );
}

export function Semana({ semana: { dias, preguntas, previa, partes, estudiados } }: { semana: Datos }) {
  return (
    <div class="progreso-vista">
      <div>
        <h2>{estudiados === 0 ? 'Esta semana aún no estudias' : `Esta semana estudiaste ${estudiados} ${estudiados === 1 ? 'día' : 'días'}`}</h2>
        <Barras dias={dias} />
      </div>
      <dl class="progreso-datos">
        <div><dt>Preguntas esta semana</dt><dd>{preguntas}</dd></div>
        <div><dt>La semana pasada</dt><dd>{previa}</dd></div>
        <div><dt>Partes leídas esta semana</dt><dd>{partes}</dd></div>
      </dl>
    </div>
  );
}
