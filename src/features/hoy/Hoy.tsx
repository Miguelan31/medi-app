import { buscarMateria, MATERIAS, nombreNivel } from '../../data/materias.ts';
import { useEstudio, type Estudio } from '../../data/progreso.ts';
import { AvanceNivel } from '../../ui/AvanceNivel.tsx';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { Portada } from '../../ui/Portada.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import './hoy.css';

/** El tomo actual sale del estante; los otros tres se ven por el lomo. */
function Contenido({ estudio }: { estudio: Estudio }) {
  const leccion = estudio.enCurso ?? estudio.siguiente;
  const actual = buscarMateria(leccion?.materia) ?? estudio.materia;
  const nivel = leccion?.nivel ?? estudio.nivel(actual.id);
  const avance = estudio.avance(actual.id, nivel);
  return (
    <>
      <div class="estante">
        <div class="estante-tomo entra">
          <Portada materia={actual} avance={avance} />
          <span class="solo-lector">Tu tomo actual: {actual.nombre}</span>
        </div>
        {MATERIAS.filter((m) => m !== actual).map((m) => (
          <a key={m.id} class="lomo" href={enlaces.materia(m.id)} data-materia={m.id} aria-label={m.nombre}>
            <span>{m.corto}</span>
          </a>
        ))}
      </div>
      <div class="hoy-texto pila-corta">
        <AvanceNivel nombre={nombreNivel(nivel)} avance={avance} />
        {leccion ? (
          <>
            <h2>{leccion.titulo}</h2>
            <p class="secundario">Lección {leccion.orden}, {leccion.publicada.minutos} min.</p>
            <Boton href={enlaces.leccion(leccion.id)}>
              {leccion === estudio.enCurso ? 'Continuar lección' : 'Empezar lección'}
            </Boton>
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
    </>
  );
}

export function Hoy() {
  const estudio = useEstudio();
  return <div class="hoy"><TituloPagina>Hoy</TituloPagina>{estudio && <Contenido estudio={estudio} />}</div>;
}
