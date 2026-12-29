import { temario, type FichaPublicada } from '../../data/contenido.ts';
import { siguienteDe } from '../../data/orden.ts';
import { enlaces } from '../../ui/enlaces.ts';

/** Paso discreto a lo que sigue. No responde preguntas ni marca nada como completado. */
export function SiguienteLeccion({ ficha }: { ficha: FichaPublicada }) {
  const siguiente = siguienteDe(temario, ficha.id);
  return (
    <nav aria-label="Después de esta lección">
      {siguiente ? (
        <a class="lectura-sigue" href={enlaces.leccion(siguiente.id)}>
          <span>
            <span class="secundario">Siguiente lección</span>
            <span class="lectura-sigue-titulo">{siguiente.titulo}</span>
            <span class="secundario">{siguiente.publicada.minutos} min</span>
          </span>
        </a>
      ) : (
        <a class="lectura-sigue" href={enlaces.nivel(ficha.nivel)}>
          <span>
            <span class="secundario">Es la última lección publicada</span>
            <span class="lectura-sigue-titulo">Volver al temario</span>
          </span>
        </a>
      )}
    </nav>
  );
}
