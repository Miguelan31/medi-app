import { useEffect } from 'preact/hooks';
import { leccionesDe } from '../../data/contenido.ts';
import { NIVELES, type Materia, type NivelId } from '../../data/materias.ts';
import { recordarMateria, useAvances } from '../../data/progreso.ts';
import { enlaces } from '../../ui/enlaces.ts';
import { EstadoVacio } from '../../ui/EstadoVacio.tsx';
import { FilaLeccion } from '../../ui/FilaLeccion.tsx';
import { Portada } from '../../ui/Portada.tsx';
import { Recordado } from '../../ui/Recordado.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { PestanasNivel } from './PestanasNivel.tsx';
import './materia.css';

/** La materia abierta como un álbum: portada a un lado, lecciones al otro. */
export function VistaMateria({ materia, nivel }: { materia: Materia; nivel: NivelId }) {
  const avance = useAvances()[materia.id];
  const lecciones = leccionesDe(materia.id, nivel);
  const nombreNivel = NIVELES.find((n) => n.id === nivel)?.nombre.toLowerCase();
  useEffect(() => void recordarMateria(materia.id), [materia.id]);

  return (
    <div class="pila">
      <a class="volver" href={enlaces.temario}>Volver al temario</a>
      <article class="album" data-materia={materia.id}>
        <div class="album-portada"><Portada materia={materia} porcentaje={avance?.porcentaje} /></div>
        <div class="album-titulo pila-corta">
          <TituloPagina>{materia.nombre}</TituloPagina>
          <Recordado avance={avance} />
        </div>
        <div class="album-lecciones">
          <PestanasNivel materia={materia.id} nivel={nivel} />
          <div id="panel-nivel" class="album-panel" role="tabpanel" aria-labelledby={`nivel-${nivel}`} tabIndex={0}>
            {lecciones.length ? (
              <ul class="lista">{lecciones.map((l) => <FilaLeccion key={l.id} leccion={l} />)}</ul>
            ) : (
              <EstadoVacio titulo={`El nivel ${nombreNivel} está en preparación`}>
                Cada lección aparecerá aquí, en orden, cuando todas sus fuentes estén verificadas.
              </EstadoVacio>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
