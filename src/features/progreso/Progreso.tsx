import { useState } from 'preact/hooks';
import { MATERIAS, NIVELES } from '../../data/materias.ts';
import { useEstudio } from '../../data/progreso.ts';
import { AvanceNivel } from '../../ui/AvanceNivel.tsx';
import { Portada } from '../../ui/Portada.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { CopiaProgreso } from './CopiaProgreso.tsx';
import './progreso.css';

function Materias() {
  const estudio = useEstudio();
  return (
    <ul class="panel lista">
      {MATERIAS.map((m) => (
        <li key={m.id} class="progreso-fila">
          <Portada materia={m} avance={estudio?.avance(m.id, estudio.nivel(m.id))} tamano="mini" />
          <div class="progreso-texto">
            <strong>{m.nombre}</strong>
            {estudio && (
              <ul class="progreso-niveles">
                {NIVELES.map((n) => <li key={n.id}><AvanceNivel nombre={n.nombre} avance={estudio.avance(m.id, n.id)} /></li>)}
                <li class="progreso-total"><AvanceNivel nombre="Toda la materia" avance={estudio.avance(m.id)} /></li>
              </ul>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Progreso() {
  // Al importar una copia, la clave nueva obliga a leer otra vez los datos.
  const [lectura, setLectura] = useState(0);
  return (
    <div class="pila progreso">
      <div class="pila-corta">
        <TituloPagina>Progreso</TituloPagina>
        <p class="secundario">Aquí cuenta lo que recuerdas al responder, no las lecciones que abres. Todas las lecciones previstas pesan igual.</p>
      </div>
      <Materias key={lectura} />
      <CopiaProgreso alImportar={() => setLectura((n) => n + 1)} />
    </div>
  );
}
