import { estaPublicada, type FichaLeccion } from '../../data/contenido.ts';
import type { Estudio } from '../../data/progreso.ts';
import { enlaces } from '../../ui/enlaces.ts';
import { FilaLeccion } from '../../ui/FilaLeccion.tsx';

/** Primero lo que ya se puede estudiar; después, lo previsto. Cada una conserva su número de orden. */
export function ListaNivel({ lecciones, estudio }: { lecciones: FichaLeccion[]; estudio: Estudio | undefined }) {
  const publicadas = lecciones.filter(estaPublicada);
  const previstas = lecciones.filter((l) => !estaPublicada(l));
  return (
    <div class="pila">
      {publicadas.length > 0 && (
        <section class="grupo">
          <h2>Para estudiar</h2>
          <ul class="lista">
            {publicadas.map((l) => {
              const sabidas = estudio?.recordadas(l) ?? 0;
              const detalle = [
                `${l.publicada.minutos} min`,
                sabidas > 0 && `recuerdas ${sabidas} de ${l.publicada.preguntas.length}`,
                l.publicada.borrador && 'borrador',
              ].filter(Boolean).join(' · ');
              return (
                <FilaLeccion key={l.id} leccion={l} href={enlaces.leccion(l.id)} detalle={detalle}
                  estado={estudio?.estadoLeccion(l)} />
              );
            })}
          </ul>
        </section>
      )}
      {previstas.length > 0 && (
        <section class="grupo">
          <h2>En preparación <span class="secundario">({previstas.length})</span></h2>
          <ul class="lista-prevista">{previstas.map((l) => <FilaLeccion key={l.id} leccion={l} />)}</ul>
        </section>
      )}
    </div>
  );
}
