import type { Agenda } from '../../data/agenda.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { EstadoVacio } from '../../ui/EstadoVacio.tsx';
import { TemasMemoria } from '../../ui/memoria/TemasMemoria.tsx';

const TRAMOS = [
  { id: 'dominadas', nombre: 'Las dominas', detalle: 'las recuerdas por semanas' },
  { id: 'bien', nombre: 'Vas bien', detalle: 'aciertas, pero es reciente' },
  { id: 'reforzar', nombre: 'Por reforzar', detalle: 'fallaste o toca repasarlas' },
] as const;

/** Qué tan firme está lo respondido, en general y por tema. */
export function Memoria({ repasos: { memoria, temas } }: { repasos: Agenda }) {
  const total = memoria.dominadas + memoria.bien + memoria.reforzar;
  if (!total) {
    return (
      <EstadoVacio titulo="Aún no hay nada que mostrar" accion={<Boton href={enlaces.practica}>Practicar un tema</Boton>}>
        Cuando respondas preguntas, aquí verás cuáles dominas y cuáles conviene reforzar.
      </EstadoVacio>
    );
  }
  const de = `${total} ${total === 1 ? 'pregunta' : 'preguntas'}`;
  return (
    <div class="progreso-vista">
      <div>
        <h2>{memoria.dominadas ? `Dominas ${memoria.dominadas} de ${de}` : `Ya respondiste ${de}`}</h2>
        <div class="progreso-tramos" aria-hidden="true">
          {TRAMOS.filter((t) => memoria[t.id]).map((t) => <i key={t.id} data-tramo={t.id} style={{ flexGrow: memoria[t.id] }} />)}
        </div>
        <dl class="progreso-leyenda">
          {TRAMOS.map((t) => (
            <div key={t.id}><dt><i data-tramo={t.id} aria-hidden="true" /><span>{t.nombre} <span class="secundario">{t.detalle}</span></span></dt><dd>{memoria[t.id]}</dd></div>
          ))}
        </dl>
      </div>
      <section aria-labelledby="progreso-por-tema"><h3 id="progreso-por-tema">Por tema</h3><TemasMemoria temas={temas} desde="progreso" /></section>
    </div>
  );
}
