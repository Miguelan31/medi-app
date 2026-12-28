import { buscarMateria, MATERIAS, nombreNivel } from '../../data/materias.ts';
import { useEstudio, type Estudio } from '../../data/progreso.ts';
import { AvanceNivel } from '../../ui/AvanceNivel.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { Portada } from '../../ui/Portada.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { Propuesta } from './Propuesta.tsx';
import './hoy.css';

/** El tomo actual sale del estante; los otros tres se ven por el lomo. */
function Contenido({ estudio }: { estudio: Estudio }) {
  const leccion = 'leccion' in estudio.hoy ? estudio.hoy.leccion : undefined;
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
        <Propuesta hoy={estudio.hoy} />
      </div>
    </>
  );
}

export function Hoy() {
  const estudio = useEstudio();
  return <div class="hoy"><TituloPagina>Hoy</TituloPagina>{estudio && <Contenido estudio={estudio} />}</div>;
}
