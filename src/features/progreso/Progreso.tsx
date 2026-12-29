import { useState } from 'preact/hooks';
import { parte } from '../../data/avance.ts';
import { NIVELES } from '../../data/materias.ts';
import { useEstudio, type Estudio } from '../../data/progreso.ts';
import { useTinte } from '../../ui/flotante.ts';
import { Medidor } from '../../ui/Medidor.tsx';
import { Portada } from '../../ui/Portada.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { Aciertos } from './Aciertos.tsx';
import { Apariencia } from './Apariencia.tsx';
import { CopiaProgreso } from './CopiaProgreso.tsx';
import { EfectoVidrio } from './EfectoVidrio.tsx';
import { LoQueRecuerdas } from './LoQueRecuerdas.tsx';
import { PorModulo } from './PorModulo.tsx';
import './progreso.css';

const Completadas = ({ estudio }: { estudio: Estudio }) => (
  <section class="progreso-grupo" aria-labelledby="completadas-titulo">
    <h2 id="completadas-titulo">Temas completados</h2>
    <p class="secundario">Un tema queda completado al leerlo hasta el 100 %. Las preguntas sirven de repaso.</p>
    <ul class="panel progreso-niveles">
      {NIVELES.map((n) => {
        const cuenta = estudio.completadas(n.id);
        return (
          <li key={n.id} class="progreso-fila">
            <Portada nivel={n.id} avance={parte(cuenta)} tamano="mini" />
            <Medidor nombre={n.nombre} cuenta={cuenta} tono="dorado" />
          </li>
        );
      })}
    </ul>
  </section>
);

function Resumen() {
  const estudio = useEstudio();
  return estudio ? <><Completadas estudio={estudio} /><PorModulo modulos={estudio.modulos} /><LoQueRecuerdas repasos={estudio.repasos} /><Aciertos aciertos={estudio.practica.aciertos} /></> : null;
}

export function Progreso() {
  // Al importar una copia, la clave nueva obliga a leer otra vez los datos.
  const [lectura, setLectura] = useState(0);
  useTinte('progreso');
  return (
    <div class="progreso">
      <TituloPagina>Progreso</TituloPagina>
      <Resumen key={lectura} />
      <Apariencia key={`apariencia-${lectura}`} />
      <EfectoVidrio key={`vidrio-${lectura}`} />
      <CopiaProgreso alImportar={() => setLectura((n) => n + 1)} />
    </div>
  );
}
