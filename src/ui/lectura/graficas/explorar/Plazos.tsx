import { useState } from 'preact/hooks';
import { decirHoras, type GraficaPlazos, type Opcion } from '../../../../data/explorar.ts';
import { MarcoExplorar, type PropsExplorar } from './MarcoExplorar.tsx';
import { Objeto } from './Objeto.tsx';

type Estado = 'siempre' | 'si' | 'depende' | 'no';
const ROTULOS: Record<Estado, string> = { siempre: 'Siempre', si: 'A tiempo', depende: 'Depende', no: 'Ya no' };

const estadoDe = (o: Opcion, horas: number): Estado =>
  o.hasta === undefined ? 'siempre' : horas <= o.hasta ? 'si' : o.depende ? 'depende' : 'no';

function Lamina({ grafica: { opciones, ademas = [] } }: { grafica: GraficaPlazos }) {
  const dias = Math.max(...opciones.map((o) => o.hasta ?? 0)) / 24;
  return (
    <ul class="lamina-plazos">
      {opciones.map((o) => (
        <li key={o.nombre}>
          <Objeto nombre={o.objeto} />
          <div>
            <strong>{o.nombre}</strong>
            {o.hasta !== undefined && (
              <span class="lamina-dias" aria-hidden="true">{Array.from({ length: dias }, (_, i) => <i key={i} data-sirve={i < o.hasta! / 24 || undefined}>{i + 1}</i>)}</span>
            )}
            <p>{o.hasta === undefined ? 'Siempre.' : `Hasta ${o.hasta <= 72 ? `${o.hasta} horas` : decirHoras(o.hasta)}.`} {o.texto} {o.despues && `Después: ${o.despues.charAt(0).toLowerCase()}${o.despues.slice(1)}`}</p>
          </div>
        </li>
      ))}
      {ademas.map((a) => <li key={a.nombre}><Objeto nombre={a.objeto} /><div><strong>{a.nombre}</strong><p>{a.texto}</p></div></li>)}
    </ul>
  );
}

/** Se desliza el tiempo y cada opción dice si todavía sirve. */
export function Plazos(props: PropsExplorar<GraficaPlazos>) {
  const { opciones, ademas = [], eje, pregunta } = props.grafica;
  const [horas, setHoras] = useState(eje.inicio);
  const parte = (v: number): number => (v - eje.paso) / (eje.hasta - eje.paso);
  return (
    <MarcoExplorar {...props} lamina={<Lamina grafica={props.grafica} />}
      datos={[...opciones, ...ademas].map((o) => ({ nombre: o.nombre, texto: [o.texto, 'despues' in o ? o.despues : ''].join(' ').trim(), respaldo: o.respaldo }))}>
      <div class="escena escena-plazos">
        <div>
          <p class="escena-tiempo" aria-hidden="true"><span>{pregunta}</span><strong>{decirHoras(horas)}</strong></p>
          <input type="range" min={eje.paso} max={eje.hasta} step={eje.paso} value={horas} aria-label={pregunta} aria-valuetext={decirHoras(horas)}
            onInput={(e) => setHoras(Number(e.currentTarget.value))} />
          <div class="escena-marcas" aria-hidden="true">{eje.marcas.map((m) => <span key={m.en} style={{ '--parte': parte(m.en) }}>{m.nombre}</span>)}</div>
        </div>
        <ul>
          {opciones.map((o) => {
            const estado = estadoDe(o, horas);
            return (
              <li key={o.nombre} data-estado={estado}>
                <Objeto nombre={o.objeto} />
                <p><small>{ROTULOS[estado]}</small><strong>{o.nombre}</strong><span>{estado === 'si' || estado === 'siempre' ? o.texto : o.despues}</span></p>
              </li>
            );
          })}
        </ul>
      </div>
    </MarcoExplorar>
  );
}
