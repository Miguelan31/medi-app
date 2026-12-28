import { useState } from 'preact/hooks';
import { MATERIAS } from '../../data/materias.ts';
import { useAvances } from '../../data/progreso.ts';
import { Portada } from '../../ui/Portada.tsx';
import { Recordado } from '../../ui/Recordado.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { CopiaProgreso } from './CopiaProgreso.tsx';
import './progreso.css';

function Materias() {
  const avances = useAvances();
  return (
    <ul class="panel lista">
      {MATERIAS.map((m) => (
        <li key={m.id} class="progreso-fila">
          <Portada materia={m} porcentaje={avances[m.id]?.porcentaje} tamano="mini" />
          <span class="progreso-texto"><strong>{m.nombre}</strong><Recordado avance={avances[m.id]} /></span>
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
        <p class="secundario">Aquí cuenta lo que recuerdas al responder, no las lecciones que abres.</p>
      </div>
      <Materias key={lectura} />
      <CopiaProgreso alImportar={() => setLectura((n) => n + 1)} />
    </div>
  );
}
