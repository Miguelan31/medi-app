import { leccionesDe } from '../../data/contenido.ts';
import { MATERIAS } from '../../data/materias.ts';
import { useAvances } from '../../data/progreso.ts';
import { enlaces } from '../../ui/enlaces.ts';
import { Portada } from '../../ui/Portada.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import './temario.css';

const contar = (n: number): string => (n === 0 ? 'En preparación' : n === 1 ? '1 lección' : `${n} lecciones`);

export function Temario() {
  const avances = useAvances();
  return (
    <div class="pila">
      <div class="pila-corta">
        <TituloPagina>Temario</TituloPagina>
        <p class="secundario lectura">Cuatro tomos, cada uno en tres niveles. El dibujo se estampa en dorado con lo que recuerdas.</p>
      </div>
      <ul class="coleccion">
        {MATERIAS.map((m) => (
          <li key={m.id}>
            <a class="coleccion-tomo" href={enlaces.materia(m.id)}>
              <Portada materia={m} porcentaje={avances[m.id]?.porcentaje} />
              <span class="coleccion-nombre">{m.nombre}</span>
              <span class="secundario">{contar(leccionesDe(m.id).length)}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
