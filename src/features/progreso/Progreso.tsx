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
import { PorModulo } from './PorModulo.tsx';
import './progreso.css';

const Completadas = ({ estudio }: { estudio: Estudio }) => (
  <section class="progreso-grupo" aria-labelledby="completadas-titulo">
    <h2 id="completadas-titulo">Lecciones completadas</h2>
    <p class="secundario">Una lección se completa al responder todas sus preguntas, aunque falles alguna.</p>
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

function Recordadas({ estudio }: { estudio: Estudio }) {
  const hay = estudio.recuerdo.total > 0;
  return (
    <section class="panel progreso-tarjeta" aria-labelledby="recordadas-titulo">
      <h2 id="recordadas-titulo">Preguntas recordadas</h2>
      <p class="secundario">
        {hay
          ? 'Se mide aparte: baja si olvidas una respuesta y sube cuando la recuperas.'
          : 'Aparecerán aquí cuando haya lecciones con preguntas.'}
      </p>
      {hay && <Medidor nombre="En todos los niveles" cuenta={estudio.recuerdo} />}
    </section>
  );
}

function Resumen() {
  const estudio = useEstudio();
  return estudio ? <><Completadas estudio={estudio} /><PorModulo modulos={estudio.modulos} /><Recordadas estudio={estudio} /><Aciertos aciertos={estudio.practica.aciertos} /></> : null;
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
