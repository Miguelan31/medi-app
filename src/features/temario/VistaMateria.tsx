import { useEffect } from 'preact/hooks';
import { parte } from '../../data/avance.ts';
import { leccionesDe } from '../../data/contenido.ts';
import { NIVELES, type Materia, type NivelId } from '../../data/materias.ts';
import { recordarNivel, useEstudio } from '../../data/progreso.ts';
import { AvanceNivel } from '../../ui/AvanceNivel.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { useTinte } from '../../ui/flotante.ts';
import { Pestanas } from '../../ui/Pestanas.tsx';
import { Portada } from '../../ui/Portada.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { ListaNivel } from './ListaNivel.tsx';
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
  useTinte(materia.id);
  const completadas = nivel && estudio?.completadas(materia.id, nivel);

  return (
    <div class="pila">
      <a class="volver" href={enlaces.temario}>Volver al temario</a>
      <article class="album" data-materia={materia.id}>
        <div class="album-portada"><Portada materia={materia} avance={completadas && parte(completadas)} rotulo={false} /></div>
        <div class="album-titulo pila-corta">
          <TituloPagina>{materia.nombre}</TituloPagina>
          {completadas && <AvanceNivel completadas={completadas} />}
          <p class="secundario">El dibujo se vuelve dorado con cada lección que completas.</p>
        </div>
        {nivel && (
          <div class="album-lecciones">
            {/* Se reemplaza la dirección para que "atrás" salga del tomo y no recorra pestañas. */}
            <Pestanas id="nivel" etiqueta="Nivel" opciones={NIVELES} activa={nivel}
              alElegir={(id) => location.replace(enlaces.materia(materia.id, id))} />
            <div id="nivel-panel" class="panel album-panel" role="tabpanel" aria-labelledby={`nivel-${nivel}`} tabIndex={0}>
              <ListaNivel lecciones={leccionesDe(materia.id, nivel)} estudio={estudio} />
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
