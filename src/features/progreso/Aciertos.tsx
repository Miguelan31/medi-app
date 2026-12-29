import { nombreNivel } from '../../data/materias.ts';
import type { ResumenPractica } from '../../data/practica.ts';
import { Medidor } from '../../ui/Medidor.tsx';

/** Aciertos de Práctica por nivel y tema. Es una medida aparte: no toca las lecciones completadas. */
export const Aciertos = ({ aciertos }: Pick<ResumenPractica, 'aciertos'>) => (
  <section class="panel progreso-tarjeta" aria-labelledby="aciertos-titulo">
    <h2 id="aciertos-titulo">Aciertos en Práctica</h2>
    <p class="secundario">
      {aciertos.length
        ? 'Cuenta tu última respuesta a cada pregunta. No cambia el dorado de los tomos.'
        : 'Aparecerán aquí cuando respondas preguntas en Práctica.'}
    </p>
    {aciertos.map((n) => (
      <div key={n.nivel} class="progreso-aciertos">
        <h3>{nombreNivel(n.nivel)}</h3>
        {n.temas.map((t) => <Medidor key={t.ficha.id} nombre={t.ficha.titulo} cuenta={t.cuenta} />)}
      </div>
    ))}
  </section>
);
