import type { ComponentChildren } from 'preact';
import type { GraficaExplorar } from '../../../../data/explorar.ts';
import type { Respaldo } from '../../../../data/grafica.ts';
import type { Fuente } from '../../../../data/leccion.ts';
import { Desplegable } from '../../../Desplegable.tsx';
import type { AlCitar } from '../../Texto.tsx';
import { Apartados, Marco } from '../Marco.tsx';

export interface PropsExplorar<G extends GraficaExplorar> {
  grafica: G;
  fuentes: Fuente[];
  alCitar: AlCitar;
}

interface Props extends PropsExplorar<Exclude<GraficaExplorar, { tipo: 'reto' }>> {
  /** Lo que se mueve. No sale en papel. */
  children: ComponentChildren;
  /** Todo a la vista, para consultar y para el papel. */
  lamina: ComponentChildren;
  datos: { nombre: string; texto: string; respaldo: Respaldo[] }[];
}

/** El marco de siempre, con la lámina en "Ver todo junto". */
export const MarcoExplorar = ({ grafica, fuentes, alCitar, children, lamina, datos }: Props) => (
  <Marco textos={grafica} nota={grafica.nota} fuentes={fuentes} alCitar={alCitar}
    datos={<ul>{datos.map((d) => <li key={d.nombre}><strong>{d.nombre}.</strong> {d.texto} <Apartados respaldo={d.respaldo} fuentes={fuentes} /></li>)}</ul>}>
    <div class="explorar">{children}</div>
    <Desplegable clase="figura-junto" titulo="Ver todo junto">{lamina}</Desplegable>
  </Marco>
);
