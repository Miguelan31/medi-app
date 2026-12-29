import { estaPublicada, type FichaLeccion } from '../../data/contenido.ts';
import type { NivelId } from '../../data/materias.ts';
import { nombreModulo } from '../../data/modulos.ts';
import type { Estudio } from '../../data/progreso.ts';
import { enlaces } from '../../ui/enlaces.ts';
import { Icono } from '../../ui/Icono.tsx';
import { avanceDe, detalleDe } from './detalle.ts';
import type { Grupo } from './Modulos.tsx';

function Tema({ leccion: l, estudio }: { leccion: FichaLeccion; estudio: Estudio }) {
  if (!estaPublicada(l)) return <li class="tema tema-previsto"><span>{l.titulo}</span><span class="secundario">En preparación</span></li>;
  const avance = avanceDe(l, estudio);
  return (
    <li>
      <a class="tema" href={enlaces.leccion(l.id)}>
        <span class="tema-marca" aria-hidden="true" data-estado={estudio.estadoLeccion(l)} style={{ '--leido': `${avance * 100}%` }} />
        <span class="tema-texto"><strong>{l.titulo}</strong><span class="secundario">{detalleDe(l, estudio)}</span></span>
      </a>
    </li>
  );
}

/** Los temas de un módulo. En celular ocupa la pantalla; en computador va junto a la lista. */
export function ModuloAbierto({ nivel, grupo: { modulo, lecciones }, estudio }: { nivel: NivelId; grupo: Grupo; estudio: Estudio }) {
  const hechas = lecciones.filter((l) => estudio.estadoLeccion(l) === 'completada').length;
  return (
    <section class="modulo-abierto" aria-labelledby="modulo-abierto">
      <a class="volver" href={enlaces.nivel(nivel)}><Icono nombre="atras" />Temario</a>
      <h2 id="modulo-abierto" tabIndex={-1}>{nombreModulo(modulo)}</h2>
      <p class="secundario">{lecciones.some(estaPublicada) ? `${hechas} de ${lecciones.length} completados` : 'En preparación'}</p>
      <ul>{lecciones.map((l) => <Tema key={l.id} leccion={l} estudio={estudio} />)}</ul>
    </section>
  );
}
