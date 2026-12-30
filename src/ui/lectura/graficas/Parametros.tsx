import type { GraficaParametros } from '../../../data/grafica.ts';
import type { Fuente } from '../../../data/leccion.ts';
import type { AlCitar } from '../Texto.tsx';
import { Apartados, Citar, Marco } from './Marco.tsx';

/** Una fila por parámetro: qué se mira y, en una sola tira, lo normal y lo que queda a los lados. */
export const Parametros = ({ grafica, fuentes, alCitar }: { grafica: GraficaParametros; fuentes: Fuente[]; alCitar: AlCitar }) => (
  <Marco textos={grafica} nota={grafica.nota} fuentes={fuentes} alCitar={alCitar}
    datos={<ul>{grafica.parametros.map((p) => <li key={p.nombre}><strong>{p.nombre}.</strong> <Apartados respaldo={p.respaldo} fuentes={fuentes} /></li>)}</ul>}>
    <ol class="parametros">
      {grafica.parametros.map((p, i) => (
        <li key={p.nombre}>
          <p class="parametro-nombre">
            <span class="parametro-orden" aria-hidden="true">{i + 1}</span>
            <span><span class="cita-union"><strong>{p.nombre}</strong><Citar respaldo={p.respaldo} fuentes={fuentes} alCitar={alCitar} /></span><small>{p.mira}</small></span>
          </p>
          {p.escalas.map(({ para, zonas }) => (
            <div key={para ?? ''} class="parametro-escala">
              {para && <p>{para}</p>}
              <ul class="zonas">
                {zonas.map((z) => <li key={z.nombre} data-normal={z.normal}><strong>{z.nombre}</strong><span>{z.valor}</span></li>)}
              </ul>
            </div>
          ))}
        </li>
      ))}
    </ol>
  </Marco>
);
