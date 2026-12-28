import { useEffect } from 'preact/hooks';
import { leccionesDe } from '../../data/contenido.ts';
import { nombreNivel, type Materia, type NivelId } from '../../data/materias.ts';
import { recordarNivel, useEstudio } from '../../data/progreso.ts';
import { AvanceNivel } from '../../ui/AvanceNivel.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { Portada } from '../../ui/Portada.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { ListaNivel } from './ListaNivel.tsx';
import { PestanasNivel } from './PestanasNivel.tsx';
import './materia.css';

interface Props {
  materia: Materia;
  /** Sin nivel en la dirección se abre el último usado. */
  nivel: NivelId | undefined;
}

/** La materia abierta como un álbum: portada a un lado, lecciones al otro. */
export function VistaMateria({ materia, nivel: pedido }: Props) {
  const estudio = useEstudio();
  const nivel = pedido ?? estudio?.nivel(materia.id);
  useEffect(() => {
    if (nivel) void recordarNivel(materia.id, nivel).catch(() => undefined);
  }, [materia.id, nivel]);
  const avance = estudio?.avance(materia.id, nivel);

  return (
    <div class="pila">
      <a class="volver" href={enlaces.temario}>Volver al temario</a>
      <article class="album" data-materia={materia.id}>
        <div class="album-portada"><Portada materia={materia} avance={avance} /></div>
        <div class="album-titulo pila-corta">
          <TituloPagina>{materia.nombre}</TituloPagina>
          {nivel && estudio && <AvanceNivel nombre={nombreNivel(nivel)} avance={avance} />}
        </div>
        {nivel && (
          <div class="album-lecciones">
            <PestanasNivel materia={materia.id} nivel={nivel} />
            <div id="panel-nivel" class="album-panel" role="tabpanel" aria-labelledby={`nivel-${nivel}`} tabIndex={0}>
              <ListaNivel lecciones={leccionesDe(materia.id, nivel)} estudio={estudio} />
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
