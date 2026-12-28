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
        <p class="secundario lectura">Cuatro tomos, cada uno en tres niveles. El dorado de cada portada muestra lo que recuerdas del último nivel que abriste.</p>
      </div>
      <ul class="coleccion">
        {MATERIAS.map((m) => {
          const nivel = estudio?.nivel(m.id) ?? 'basico';
          const avance = estudio?.avance(m.id, nivel);
          return (
            <li key={m.id}>
              <a class="coleccion-tomo" href={enlaces.materia(m.id, nivel)}>
                <Portada materia={m} avance={avance} />
                <span class="coleccion-nombre">{m.nombre}</span>
                {estudio && <AvanceNivel nombre={nombreNivel(nivel)} avance={avance} />}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
