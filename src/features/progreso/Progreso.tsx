import { useState } from 'preact/hooks';
import { parte } from '../../data/avance.ts';
import { MATERIAS, NIVELES } from '../../data/materias.ts';
import { useEstudio, type Estudio } from '../../data/progreso.ts';
import { useTinte } from '../../ui/flotante.ts';
import { Medidor } from '../../ui/Medidor.tsx';
import { Portada } from '../../ui/Portada.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { CopiaProgreso } from './CopiaProgreso.tsx';
import { EfectoVidrio } from './EfectoVidrio.tsx';
import './progreso.css';

const Completadas = ({ estudio }: { estudio: Estudio }) => (
  <section class="progreso-grupo" aria-labelledby="completadas-titulo">
    <h2 id="completadas-titulo">Lecciones completadas</h2>
    <p class="secundario">Una lección se completa al responder todas sus preguntas, aunque falles alguna.</p>
    <ul class="progreso-materias">
      {MATERIAS.map((m) => (
        <li key={m.id} class="panel progreso-fila" data-materia={m.id}>
          <Portada materia={m} avance={parte(estudio.completadas(m.id, estudio.nivel(m.id)))} tamano="mini" />
          <div class="progreso-texto">
            <h3>{m.nombre}</h3>
            <ul>{NIVELES.map((n) => <Medidor key={n.id} nombre={n.nombre} cuenta={estudio.completadas(m.id, n.id)} tono="dorado" />)}</ul>
          </div>
        </li>
      ))}
    </ul>
  </section>
);

function Recordadas({ estudio }: { estudio: Estudio }) {
  const conPreguntas = MATERIAS.filter((m) => estudio.recuerdo(m.id).total > 0);
  return (
    <section class="panel progreso-tarjeta" aria-labelledby="recordadas-titulo">
      <h2 id="recordadas-titulo">Preguntas recordadas</h2>
      <p class="secundario">
        {conPreguntas.length > 0
          ? 'Se mide aparte: baja si olvidas una respuesta y sube cuando la recuperas.'
          : 'Aparecerán aquí cuando haya lecciones con preguntas.'}
      </p>
      {conPreguntas.length > 0 && (
        <ul>{conPreguntas.map((m) => <Medidor key={m.id} nombre={m.nombre} cuenta={estudio.recuerdo(m.id)} />)}</ul>
      )}
    </section>
  );
}

function Resumen() {
  const estudio = useEstudio();
  return estudio ? <><Completadas estudio={estudio} /><Recordadas estudio={estudio} /></> : null;
}

export function Progreso() {
  // Al importar una copia, la clave nueva obliga a leer otra vez los datos.
  const [lectura, setLectura] = useState(0);
  useTinte('progreso');
  return (
    <div class="progreso">
      <TituloPagina>Progreso</TituloPagina>
      <Resumen key={lectura} />
      <EfectoVidrio key={`vidrio-${lectura}`} />
      <CopiaProgreso alImportar={() => setLectura((n) => n + 1)} />
    </div>
  );
}
