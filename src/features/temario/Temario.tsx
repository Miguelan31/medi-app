import { parte } from '../../data/avance.ts';
import { MATERIAS, nombreNivel } from '../../data/materias.ts';
import { useEstudio } from '../../data/progreso.ts';
import { AvanceNivel } from '../../ui/AvanceNivel.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { Portada } from '../../ui/Portada.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import './temario.css';

export function Temario() {
  const estudio = useEstudio();
  return (
    <div class="pila">
      <div class="pila-corta">
        <TituloPagina>Temario</TituloPagina>
        <p class="secundario lectura">Cuatro tomos, cada uno en tres niveles. Cada lección que completas vuelve dorado un tramo del dibujo del nivel que tienes abierto.</p>
      </div>
      <ul class="coleccion">
        {MATERIAS.map((m) => {
          const nivel = estudio?.nivel(m.id) ?? 'basico';
          const completadas = estudio?.completadas(m.id, nivel);
          return (
            <li key={m.id}>
              <a class="coleccion-tomo" href={enlaces.materia(m.id, nivel)}>
                <Portada materia={m} avance={completadas && parte(completadas)} />
                <span class="coleccion-nombre">{m.nombre}</span>
                {completadas && <AvanceNivel completadas={completadas} nivel={nombreNivel(nivel)} />}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
