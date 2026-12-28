import { leccionesDe } from '../../data/contenido.ts';
import { MATERIAS } from '../../data/materias.ts';
import { useAvances, useMateriaActual } from '../../data/progreso.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { Portada } from '../../ui/Portada.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import './hoy.css';

/** El tomo actual sale del estante; los otros tres se ven por el lomo. */
export function Hoy() {
  const actual = useMateriaActual();
  const avances = useAvances();
  const leccion = actual && leccionesDe(actual.id)[0];
  return (
    <div class="hoy">
      <TituloPagina>Hoy</TituloPagina>
      <div class="estante">
        {actual && (
          <>
            <div class="estante-tomo entra">
              <Portada materia={actual} porcentaje={avances[actual.id]?.porcentaje} />
              <span class="solo-lector">Tu tomo actual: {actual.nombre}</span>
            </div>
            {MATERIAS.filter((m) => m !== actual).map((m) => (
              <a key={m.id} class="lomo" href={enlaces.materia(m.id)} data-materia={m.id} aria-label={m.nombre}>
                <span>{m.corto}</span>
              </a>
            ))}
          </>
        )}
      </div>
      <div class="hoy-texto pila-corta">
        {leccion ? (
          <>
            <h2>{leccion.titulo}</h2>
            <p class="secundario">Lección {leccion.orden}, {leccion.minutos} min.</p>
            <Boton href={enlaces.materia(leccion.materia, leccion.nivel)}>Abrir el tomo</Boton>
          </>
        ) : (
          <>
            <h2>Conoce tu colección</h2>
            <p class="secundario">
              Las lecciones se publicarán cuando sus fuentes estén verificadas. Mientras llegan, recorre las cuatro
              materias y sus niveles.
            </p>
            <Boton href={enlaces.temario}>Abrir el temario</Boton>
          </>
        )}
      </div>
    </div>
  );
}
