import { parte, textoLecciones } from '../../data/avance.ts';
import { NIVELES, nombreNivel } from '../../data/materias.ts';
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

/** El tomo actual sale del estante; los otros dos se ven por el lomo. */
function Contenido({ estudio }: { estudio: Estudio }) {
  const leccion = 'leccion' in estudio.hoy ? estudio.hoy.leccion : undefined;
  const nivel = leccion?.nivel ?? estudio.nivel;
  const completadas = estudio.completadas(nivel);
  useTinte('materia');
  return (
    <>
      <div class="estante">
        <div class="estante-tomo entra">
          <Portada nivel={nivel} avance={parte(completadas)} />
          <span class="solo-lector">Tu tomo actual: {nombreNivel(nivel)}</span>
        </div>
        {NIVELES.filter((n) => n.id !== nivel).map((n) => {
          const cuenta = estudio.completadas(n.id);
          return (
            <a key={n.id} class="lomo" href={enlaces.nivel(n.id)} data-nivel={n.id} aria-label={`${n.nombre}: ${textoLecciones(cuenta)}`}>
              <span class="lomo-nombre">{n.nombre}</span>
              <Dibujo avance={parte(cuenta)} simple />
              <span class="lomo-cuenta">{cuenta.hechas}/{cuenta.total}</span>
            </a>
          );
        })}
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
