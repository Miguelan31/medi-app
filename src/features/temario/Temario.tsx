import { useEffect } from 'preact/hooks';
import { parte } from '../../data/avance.ts';
import { leccionesDe } from '../../data/contenido.ts';
import { MATERIA, NIVELES, nombreNivel, type NivelId } from '../../data/materias.ts';
import type { ModuloId } from '../../data/modulos.ts';
import { recordarNivel, useEstudio } from '../../data/progreso.ts';
import { AvanceNivel } from '../../ui/AvanceNivel.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { useTinte } from '../../ui/flotante.ts';
import { Pestanas } from '../../ui/Pestanas.tsx';
import { Portada } from '../../ui/Portada.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { ListaNivel } from './ListaNivel.tsx';
import './temario.css';

interface Props {
  /** Sin nivel en la dirección se abre el último usado. */
  nivel: NivelId | undefined;
  /** Módulo que se abre al llegar, desde Buscar. */
  modulo?: ModuloId | undefined;
}

/** El tomo del nivel abierto como un álbum: portada a un lado, lecciones al otro. */
export function Temario({ nivel: pedido, modulo }: Props) {
  const estudio = useEstudio();
  const nivel = pedido ?? estudio?.nivel;
  useEffect(() => {
    if (nivel) void recordarNivel(nivel).catch(() => undefined);
  }, [nivel]);
  useTinte('materia');
  const completadas = nivel && estudio?.completadas(nivel);

  return (
    <article class="album">
      <div class="album-portada"><Portada nivel={nivel ?? 'basico'} avance={completadas && parte(completadas)} rotulo={false} /></div>
      <div class="album-titulo pila-corta">
        <TituloPagina>Temario</TituloPagina>
        <p>{MATERIA.nombre}</p>
        {completadas && <AvanceNivel completadas={completadas} nivel={nombreNivel(nivel)} />}
        <p class="secundario">El dibujo se vuelve dorado con cada lección que completas.</p>
      </div>
      {nivel && (
        <div class="album-lecciones">
          {/* Se reemplaza la dirección para que "atrás" salga del temario y no recorra pestañas. */}
          <Pestanas id="nivel" etiqueta="Nivel" opciones={NIVELES} activa={nivel}
            alElegir={(id) => location.replace(enlaces.nivel(id))} />
          <div id="nivel-panel" class="panel album-panel" role="tabpanel" aria-labelledby={`nivel-${nivel}`} tabIndex={0}>
            {estudio && <ListaNivel key={`${nivel}/${modulo ?? ''}`} lecciones={leccionesDe(nivel)} estudio={estudio} pedido={modulo} />}
          </div>
        </div>
      )}
    </article>
  );
}
