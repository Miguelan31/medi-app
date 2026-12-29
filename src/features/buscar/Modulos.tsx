import { estaPublicada, temario, type FichaLeccion } from '../../data/contenido.ts';
import { MODULOS, nombreModulo, type ModuloId } from '../../data/modulos.ts';
import { enlaces } from '../../ui/enlaces.ts';
import { coincide } from './coincide.ts';

export const modulosQueCoinciden = (texto: string): ModuloId[] =>
  MODULOS.filter((m) => coincide(m.nombre, texto)).map((m) => m.id);

/** Lleva al nivel donde el módulo ya tiene algo para estudiar o, si no, al primero en el que aparece. */
function Fila({ modulo }: { modulo: ModuloId }) {
  const suyas = temario.filter((l: FichaLeccion) => l.modulo === modulo);
  const listas = suyas.filter(estaPublicada);
  const nivel = (listas[0] ?? suyas[0])?.nivel ?? 'basico';
  return (
    <li>
      <a class="fila" href={enlaces.modulo(nivel, modulo)}>
        <span class="fila-texto">
          <span class="fila-titulo">{nombreModulo(modulo)}</span>
          <span class="secundario">Módulo · {suyas.length} lecciones{listas.length > 0 ? `, ${listas.length} para estudiar` : ', en preparación'}</span>
        </span>
      </a>
    </li>
  );
}

export const Modulos = ({ modulos }: { modulos: ModuloId[] }) => (
  <ul class="panel lista">{modulos.map((m) => <Fila key={m} modulo={m} />)}</ul>
);
