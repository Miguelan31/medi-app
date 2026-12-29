import { useEffect } from 'preact/hooks';
import { estaPublicada, leccionesDe } from '../../data/contenido.ts';
import { NIVELES, nombreNivel, type NivelId } from '../../data/materias.ts';
import type { ModuloId } from '../../data/modulos.ts';
import { moduloAbierto, porModulo } from '../../data/orden.ts';
import { recordarNivel, useEstudio } from '../../data/progreso.ts';
import { AvanceNivel } from '../../ui/AvanceNivel.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { useTinte } from '../../ui/flotante.ts';
import { Pestanas } from '../../ui/Pestanas.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { ModuloAbierto } from './ModuloAbierto.tsx';
import { MasAdelante, Modulos } from './Modulos.tsx';
import { Seguir } from './Seguir.tsx';
import './temario.css';

interface Props {
  /** Sin nivel en la dirección se abre el último usado. */
  nivel: NivelId | undefined;
  /** Módulo elegido. En celular se ve solo él; en computador, junto a la lista. */
  modulo?: ModuloId | undefined;
}

/** El tomo del nivel y por dónde seguir; debajo, sus módulos y los temas del elegido. */
export function Temario({ nivel: pedido, modulo }: Props) {
  const estudio = useEstudio();
  const nivel = pedido ?? estudio?.nivel;
  useEffect(() => {
    if (nivel) void recordarNivel(nivel).catch(() => undefined);
  }, [nivel]);
  useTinte('materia');
  if (!nivel || !estudio) return <TituloPagina>Temario</TituloPagina>;

  const lecciones = leccionesDe(nivel);
  const grupos = porModulo(lecciones);
  const elegido = grupos.find((g) => g.modulo === modulo)
    ?? grupos.find((g) => g.modulo === moduloAbierto(lecciones, (l) => estudio.estadoLeccion(l) === 'completada'));
  return (
    <article class="temario" data-modulo={(modulo && elegido?.modulo === modulo) || undefined}>
      <div class="temario-titulo">
        <TituloPagina>Temario</TituloPagina>
        <AvanceNivel completadas={estudio.completadas(nivel)} nivel={nombreNivel(nivel)} />
      </div>
      <Seguir nivel={nivel} estudio={estudio} />
      {/* Se reemplaza la dirección para que "atrás" salga del temario y no recorra pestañas. */}
      <Pestanas id="nivel" etiqueta="Nivel" opciones={NIVELES} activa={nivel} alElegir={(id) => location.replace(enlaces.nivel(id))} />
      <div id="nivel-panel" class={lecciones.some(estaPublicada) || modulo ? 'temario-panel' : undefined} role="tabpanel" aria-labelledby={`nivel-${nivel}`} tabIndex={0}>
        <div class="temario-lista">
          <Modulos nivel={nivel} grupos={grupos} estudio={estudio} elegido={elegido?.modulo} />
          <MasAdelante key={nivel} nivel={nivel} grupos={grupos} />
        </div>
        {elegido && <ModuloAbierto nivel={nivel} grupo={elegido} estudio={estudio} />}
      </div>
    </article>
  );
}
