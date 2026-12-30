import { parte, textoTemas } from '../../data/avance.ts';
import { NIVELES, nombreNivel } from '../../data/materias.ts';
import { useEstudio, type Estudio } from '../../data/progreso.ts';
import { sitioPendiente } from '../../data/regreso.ts';
import { AvanceNivel } from '../../ui/AvanceNivel.tsx';
import { Dibujo } from '../../ui/Dibujo.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { useTinte } from '../../ui/flotante.ts';
import { Portada } from '../../ui/Portada.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { Propuesta } from './Propuesta.tsx';
import { Regreso } from './Regreso.tsx';
import './hoy.css';

const fechaDeHoy = (): string => {
  const texto = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

/** El tomo actual sale del estante; los otros dos se ven por el lomo. */
function Contenido({ estudio }: { estudio: Estudio }) {
  const leccion = 'leccion' in estudio.hoy ? estudio.hoy.leccion : undefined;
  const nivel = leccion?.nivel ?? estudio.nivel;
  const completadas = estudio.completadas(nivel);
  const sitio = sitioPendiente();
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
            <a key={n.id} class="lomo" href={enlaces.nivel(n.id)} data-nivel={n.id} aria-label={`${n.nombre}: ${textoTemas(cuenta)}`}>
              <span class="lomo-nombre">{n.nombre}</span>
              <Dibujo avance={parte(cuenta)} simple />
              <span class="lomo-cuenta">{cuenta.hechas}/{cuenta.total}</span>
            </a>
          );
        })}
      </div>
      <div class="hoy-texto pila-corta">
        {sitio
          ? <Regreso sitio={sitio} hoy={estudio.hoy} />
          : <><AvanceNivel completadas={completadas} nivel={nombreNivel(nivel)} /><Propuesta hoy={estudio.hoy} /></>}
      </div>
    </>
  );
}

export function Hoy() {
  const estudio = useEstudio();
  return <div class="hoy"><div class="hoy-titulo"><p class="secundario">{fechaDeHoy()}</p><TituloPagina>Hoy</TituloPagina></div>{estudio && <Contenido estudio={estudio} />}</div>;
}
