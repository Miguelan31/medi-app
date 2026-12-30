import { useState } from 'preact/hooks';
import type { GraficaReparto } from '../../../../data/esquemas.ts';
import { Apilados } from '../explorar/Apilados.tsx';
import { MarcoExplorar, type PropsExplorar } from '../explorar/MarcoExplorar.tsx';
import { Objeto } from '../explorar/Objeto.tsx';

const Diez = ({ partes, visto }: { partes: GraficaReparto['partes']; visto?: number }) => (
  <div class="diez" aria-hidden="true">
    {partes.flatMap((x, i) => Array.from({ length: x.cuantos }, (_, j) => <span key={`${i}-${j}`} data-fuera={(visto !== undefined && visto !== i) || undefined}><Objeto nombre={x.objeto} /></span>))}
  </div>
);

/** Diez casos a la vista. Se elige una parte y las demás se apagan. */
export function Reparto(props: PropsExplorar<GraficaReparto>) {
  const { partes, elige } = props.grafica;
  const [en, setEn] = useState(0);
  return (
    <MarcoExplorar {...props}
      lamina={<div class="lamina-reparto"><Diez partes={partes} /><ul>{partes.map((x) => <li key={x.nombre}><strong>{x.cuantos}</strong><p><strong>{x.nombre}</strong> {x.texto}</p></li>)}</ul></div>}
      datos={partes.map((x) => ({ nombre: `${x.cuantos} de cada 10, ${x.nombre.toLowerCase()}`, texto: x.texto, respaldo: x.respaldo }))}>
      <div class="escena escena-reparto">
        <Diez partes={partes} visto={en} />
        <div class="escena-lado">
          <div class="escena-pasos" role="group" aria-label={elige}>
            {partes.map((x, i) => <button key={x.nombre} type="button" aria-pressed={i === en} data-largo onClick={() => setEn(i)}>{x.nombre}</button>)}
          </div>
          <Apilados visto={en} textos={partes.map((x) => <><p class="escena-cifra"><strong>{x.cuantos}</strong> <span>de cada 10</span></p><p>{x.texto}</p></>)} />
        </div>
      </div>
    </MarcoExplorar>
  );
}
