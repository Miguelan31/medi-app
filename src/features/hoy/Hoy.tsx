import { parte } from '../../data/avance.ts';
import { buscarMateria, MATERIAS, nombreNivel } from '../../data/materias.ts';
import { useEstudio, type Estudio } from '../../data/progreso.ts';
import { AvanceNivel } from '../../ui/AvanceNivel.tsx';
import { Boton } from '../../ui/Boton.tsx';
import { Dibujo } from '../../ui/Dibujo.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { useTinte } from '../../ui/flotante.ts';
import { Portada } from '../../ui/Portada.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { Propuesta } from './Propuesta.tsx';
import './hoy.css';

const PorRepasar = ({ total }: { total: number }) => (
  <section class="panel hoy-repaso">
    <strong class="hoy-cifra">{total}</strong>
    <p>{total === 1 ? 'Pregunta por repasar' : 'Preguntas por repasar'}</p>
    <Boton variante="secundario" href={enlaces.repasar}>Repasar</Boton>
  </section>
);

const fechaDeHoy = (): string => {
  const texto = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

/** El tomo actual sale del estante; los otros tres se ven por el lomo. */
function Contenido({ estudio }: { estudio: Estudio }) {
  const leccion = 'leccion' in estudio.hoy ? estudio.hoy.leccion : undefined;
  const actual = buscarMateria(leccion?.materia) ?? estudio.materia;
  const nivel = leccion?.nivel ?? estudio.nivel(actual.id);
  const completadas = estudio.completadas(actual.id, nivel);
  useTinte(actual.id);
  return (
    <>
      <div class="estante">
        <div class="estante-tomo entra">
          <Portada materia={actual} avance={parte(completadas)} />
          <span class="solo-lector">Tu tomo actual: {actual.nombre}</span>
        </div>
        {MATERIAS.filter((m) => m !== actual).map((m) => (
          <a key={m.id} class="lomo" href={enlaces.materia(m.id)} data-materia={m.id} aria-label={m.nombre}>
            <span>{m.corto}</span>
            <Dibujo materia={m.id} avance={0} simple />
          </a>
        ))}
      </div>
      <div class="hoy-texto pila-corta">
        <AvanceNivel completadas={completadas} nivel={nombreNivel(nivel)} />
        <Propuesta hoy={estudio.hoy} />
      </div>
      {estudio.porRepasar > 0 && estudio.hoy.estado !== 'repasar' && <PorRepasar total={estudio.porRepasar} />}
    </>
  );
}

export function Hoy() {
  const estudio = useEstudio();
  return <div class="hoy"><div class="hoy-titulo"><p class="secundario">{fechaDeHoy()}</p><TituloPagina>Hoy</TituloPagina></div>{estudio && <Contenido estudio={estudio} />}</div>;
}
