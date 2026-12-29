import { nombreModulo } from '../../data/modulos.ts';
import type { Estudio } from '../../data/progreso.ts';
import { Medidor } from '../../ui/Medidor.tsx';

/** Avance de los módulos que ya tienen algo publicado. Lecciones y aciertos son dos medidas distintas. */
export const PorModulo = ({ modulos }: Pick<Estudio, 'modulos'>) => modulos.length === 0 ? null : (
  <section class="panel progreso-tarjeta" aria-labelledby="modulos-titulo">
    <h2 id="modulos-titulo">Por módulo</h2>
    <p class="secundario">Aparece cada módulo con lecciones publicadas, sumando los tres niveles.</p>
    {modulos.map((m) => (
      <div key={m.modulo} class="progreso-aciertos">
        <h3>{nombreModulo(m.modulo)}</h3>
        <Medidor nombre="Lecciones completadas" cuenta={m.completadas} tono="dorado" />
        {m.aciertos.total > 0 && <Medidor nombre="Aciertos en Práctica" cuenta={m.aciertos} />}
      </div>
    ))}
  </section>
);
