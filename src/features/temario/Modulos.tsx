import { estaPublicada, type FichaLeccion } from '../../data/contenido.ts';
import type { NivelId } from '../../data/materias.ts';
import { nombreModulo, type ModuloId } from '../../data/modulos.ts';
import type { Estudio } from '../../data/progreso.ts';
import { dosColumnas } from '../../navegacion.ts';
import { Desplegable } from '../../ui/Desplegable.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { avanceDe } from './detalle.ts';

export interface Grupo { modulo: ModuloId; lecciones: FichaLeccion[] }

interface Props {
  nivel: NivelId;
  grupos: Grupo[];
  estudio: Estudio;
  elegido: ModuloId | undefined;
}

/** Los módulos con algo para estudiar. Cada rayita es un tema: dorada si se completó. */
export function Modulos({ nivel, grupos, estudio, elegido }: Props) {
  return (
    <ul>
      {grupos.filter((g) => g.lecciones.some(estaPublicada)).map(({ modulo, lecciones }) => {
        const hechas = lecciones.filter((l) => estudio.estadoLeccion(l) === 'completada').length;
        const href = enlaces.modulo(nivel, modulo);
        return (
          <li key={modulo}>
            {/* En dos columnas se reemplaza la dirección, como en los niveles: "atrás" no recorre los módulos mirados. */}
            <a class="modulo" href={href} data-elegido={modulo === elegido || undefined} aria-current={(modulo === elegido && dosColumnas()) || undefined}
              onClick={(e) => { if (dosColumnas() && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); location.replace(href); } }}>
              <span class="modulo-nombre">{nombreModulo(modulo)}</span>
              <span class="secundario">{hechas} de {lecciones.length}<span class="solo-lector"> completados</span></span>
              <span class="modulo-temas" aria-hidden="true">
                {lecciones.map((l) => {
                  const avance = estaPublicada(l) ? avanceDe(l, estudio) : 0;
                  return <span key={l.id} data-completo={avance === 1 || undefined} style={{ '--leido': `${avance * 100}%` }} />;
                })}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** Se recuerda mientras la app siga abierta, para encontrarlo igual al volver de un tema. */
const abiertos = new Set<NivelId>();

/** Lo que aún no se publica, en una sola fila. */
export function MasAdelante({ nivel, grupos }: Pick<Props, 'nivel' | 'grupos'>) {
  const faltan = grupos.map((g) => ({ ...g, lecciones: g.lecciones.filter((l) => !estaPublicada(l)) })).filter((g) => g.lecciones.length);
  const total = faltan.reduce((n, g) => n + g.lecciones.length, 0);
  if (!total) return null;
  return (
    <Desplegable clase="adelante" abierto={abiertos.has(nivel)} alCambiar={(abierto) => void (abierto ? abiertos.add(nivel) : abiertos.delete(nivel))}
      titulo={<span class="adelante-titulo"><strong>Más adelante</strong><span class="secundario">{total === 1 ? '1 tema' : `${total} temas`} en preparación</span></span>}>
      {faltan.map(({ modulo, lecciones }) => (
        <div key={modulo}><h3>{nombreModulo(modulo)}</h3><ul class="secundario">{lecciones.map((l) => <li key={l.id}>{l.titulo}</li>)}</ul></div>
      ))}
    </Desplegable>
  );
}
