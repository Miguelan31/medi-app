import { estaPublicada, type FichaLeccion, type FichaPublicada } from '../../data/contenido.ts';
import { nombreModulo, type ModuloId } from '../../data/modulos.ts';
import { moduloAbierto, porModulo } from '../../data/orden.ts';
import type { Estudio } from '../../data/progreso.ts';
import { Desplegable } from '../../ui/Desplegable.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { FilaLeccion } from '../../ui/FilaLeccion.tsx';

/** Módulos que se abrieron o cerraron a mano, para encontrarlos igual al volver de una lección. */
const elegidos = new Map<string, boolean>();

function Publicada({ leccion: l, estudio }: { leccion: FichaPublicada; estudio: Estudio }) {
  const sabidas = estudio.recordadas(l);
  const detalle = [
    `${l.publicada.minutos} min`,
    sabidas > 0 && `recuerdas ${sabidas} de ${l.publicada.preguntas.length}`,
    l.publicada.borrador && 'borrador',
  ].filter(Boolean).join(' · ');
  const esSiguiente = estudio.hoy.estado === 'empezar' && estudio.hoy.leccion.id === l.id;
  return (
    <FilaLeccion leccion={l} href={enlaces.leccion(l.id)} detalle={detalle}
      estado={estudio.estadoLeccion(l) ?? (esSiguiente ? 'siguiente' : undefined)} />
  );
}

function resumir(disponibles: number, faltan: number): string {
  if (!disponibles) return `En preparación (${faltan})`;
  return [`${disponibles} para estudiar`, faltan > 0 && `${faltan} en preparación`].filter(Boolean).join(' · ');
}

interface Props {
  lecciones: FichaLeccion[];
  estudio: Estudio;
  /** Módulo pedido en la dirección: se abre siempre. */
  pedido: ModuloId | undefined;
}

/** Un desplegable por módulo. Primero lo que ya se puede estudiar; cada lección conserva su número de orden. */
export function ListaNivel({ lecciones, estudio, pedido }: Props) {
  const recomendado = moduloAbierto(lecciones, (l) => estudio.estadoLeccion(l) === 'completada');
  return (
    <div class="modulos">
      {porModulo(lecciones).map(({ modulo, lecciones: suyas }) => {
        const publicadas = suyas.filter(estaPublicada);
        const previstas = suyas.filter((l) => !estaPublicada(l));
        const clave = `${suyas[0]?.nivel ?? ''}/${modulo}`;
        return (
          <Desplegable key={clave} clase="modulo" id={`modulo-${modulo}`}
            abierto={modulo === pedido || (elegidos.get(clave) ?? modulo === recomendado)}
            alCambiar={(abierto) => elegidos.set(clave, abierto)}
            titulo={
              <span class="modulo-titulo">
                <span class="modulo-nombre">{nombreModulo(modulo)}</span>
                <span class="secundario">{resumir(publicadas.length, previstas.length)}</span>
              </span>
            }>
            {publicadas.length > 0 && <ul class="lista">{publicadas.map((l) => <Publicada key={l.id} leccion={l} estudio={estudio} />)}</ul>}
            {previstas.length > 0 && (
              <>
                {publicadas.length > 0 && <p class="modulo-faltan">En preparación</p>}
                <ul class="lista-prevista">{previstas.map((l) => <FilaLeccion key={l.id} leccion={l} />)}</ul>
              </>
            )}
          </Desplegable>
        );
      })}
    </div>
  );
}
