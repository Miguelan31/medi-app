import { TIPOS_ELEGIBLES, type TipoElegible } from '../../data/practica.ts';
import { Icono } from '../../ui/Icono.tsx';

interface Props {
  elegido: TipoElegible;
  /** Cuántas preguntas hay de cada tipo en los temas marcados. */
  cuantas: Record<TipoElegible, number>;
  alElegir: (tipo: TipoElegible) => void;
}

const VACIOS: Partial<Record<TipoElegible, string>> = { falladas: 'Por ahora no tienes ninguna', nuevas: 'Ya las viste todas en estos temas' };

/** Qué clase de preguntas. Los números cambian con los temas. */
export const Tipos = ({ elegido, cuantas, alElegir }: Props) => (
  <section aria-labelledby="practica-tipos">
    <h2 id="practica-tipos">¿Qué preguntas?</h2>
    <div class="practica-lista" role="radiogroup" aria-labelledby="practica-tipos">
      {(Object.keys(TIPOS_ELEGIBLES) as TipoElegible[]).map((tipo) => {
        const { nombre, detalle } = TIPOS_ELEGIBLES[tipo];
        const n = cuantas[tipo];
        return (
          <label key={tipo} class="casilla casilla-tipo">
            <input type="radio" name="practica-tipo" checked={tipo === elegido} disabled={!n} onChange={() => alElegir(tipo)} />
            <span class="casilla-texto"><strong>{nombre}</strong><span class="secundario">{(!n && cuantas.todas > 0 && VACIOS[tipo]) || detalle}</span></span>
            <span class="secundario casilla-cuenta">{n}<span class="solo-lector"> {n === 1 ? 'pregunta' : 'preguntas'}</span></span>
            <span class="casilla-marca" aria-hidden="true"><Icono nombre="bien" /></span>
          </label>
        );
      })}
    </div>
  </section>
);
