import type { ComponentChildren } from 'preact';
import type { Agenda } from '../../data/agenda.ts';

const Dato = ({ nombre, children }: { nombre: string; children: ComponentChildren }) => (
  <p class="progreso-dato"><span>{nombre}</span><strong>{children}</strong></p>
);

/** Qué se recuerda y qué toca repasar en cada tema. Es una medida aparte: no toca los temas completados. */
export const LoQueRecuerdas = ({ repasos: { temas, proximos, tope } }: { repasos: Agenda }) => (
  <section class="panel progreso-tarjeta" aria-labelledby="recuerdas-titulo">
    <h2 id="recuerdas-titulo">Lo que recuerdas</h2>
    {temas.length === 0 ? (
      <p class="secundario">Aparecerá aquí cuando respondas tus primeras preguntas.</p>
    ) : (
      <>
        <p class="secundario">
          <strong>Lo que recuerdas:</strong> preguntas que acertaste la última vez, de las que ya respondiste.{' '}
          <strong>Por repasar:</strong> preguntas a las que ya les toca.
        </p>
        {temas.map(({ ficha, recuerda, porRepasar }) => (
          <div key={ficha.id} class="progreso-aciertos">
            <h3>{ficha.titulo}</h3>
            <div>
              <Dato nombre="Lo que recuerdas">{recuerda.hechas} de {recuerda.total} {recuerda.total === 1 ? 'respondida' : 'respondidas'}</Dato>
              <Dato nombre="Por repasar">{porRepasar}</Dato>
            </div>
          </div>
        ))}
        <div class="progreso-aciertos">
          <h3>Próximos 7 días</h3>
          <Dato nombre="Repasos que vienen">{proximos}</Dato>
          <p class="secundario">Cuenta desde mañana y hasta tu tope de {tope} al día.</p>
        </div>
      </>
    )}
  </section>
);
