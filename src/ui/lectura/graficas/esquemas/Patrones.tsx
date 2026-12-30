import { useId, useState } from 'preact/hooks';
import { trazar, type GraficaPatrones } from '../../../../data/esquemas.ts';
import { Apilados } from '../explorar/Apilados.tsx';
import { MarcoExplorar, type PropsExplorar } from '../explorar/MarcoExplorar.tsx';
import { CINTAS } from './cintas.ts';

type Patron = GraficaPatrones['patrones'][number];
const [ANCHO, ALTO] = [300, 64];

/** La curva rellena con pintura, sobre las franjas que se repiten. */
function Curva({ patron, grafica: { hasta, franjas } }: { patron: Patron; grafica: GraficaPatrones }) {
  const id = useId();
  const x = (d: number): number => (d / hasta) * ANCHO;
  const puntos = patron.curva.map(([d, v]): [number, number] => [x(d), ALTO - 3 - (v / 100) * (ALTO - 10)]);
  const linea = trazar(puntos);
  return (
    <svg class="patron" viewBox={`0 0 ${ANCHO} ${ALTO}`} aria-hidden="true">
      <clipPath id={id}><path d={`${linea}L${ANCHO} ${ALTO}L0 ${ALTO}Z`} /></clipPath>
      {franjas?.tramos.map(([a, b]) => <rect key={a} class="patron-franja" x={x(a)} width={x(b) - x(a)} height={ALTO} rx="4" />)}
      <image href={CINTAS[patron.cinta]} width={ANCHO} height={ALTO} preserveAspectRatio="none" clip-path={`url(#${id})`} />
      <path class="patron-linea" d={linea} />
    </svg>
  );
}

/** Todas las curvas a la vista. Al tocar una, dice cómo reconocerla. */
export function Patrones(props: PropsExplorar<GraficaPatrones>) {
  const { grafica } = props;
  const { patrones, franjas, extremos, elige } = grafica;
  const [en, setEn] = useState(0);
  const leyenda = (
    <>
      {extremos && <p class="patron-extremos">{extremos.map((x) => <span key={x}>{x}</span>)}</p>}
      {franjas && <p class="patron-leyenda"><i />{franjas.nombre}</p>}
    </>
  );
  return (
    <MarcoExplorar {...props}
      lamina={<div class="lamina-escala"><ul>{patrones.map((x) => <li key={x.nombre}><p><strong>{x.nombre}</strong></p><Curva patron={x} grafica={grafica} /><p><strong>{x.estado}.</strong> {x.texto}</p></li>)}</ul>{leyenda}</div>}
      datos={patrones.map((x) => ({ nombre: x.nombre, texto: `${x.estado}. ${x.texto}`, respaldo: x.respaldo }))}>
      <div class="escena escena-escala">
        <div class="escena-lado">
          <Apilados visto={en} textos={patrones.map((x) => <><p class="escena-nombre"><strong>{x.estado}</strong></p><p>{x.texto}</p></>)} />
          <div class="escala-filas" role="group" aria-label={elige}>
            {patrones.map((x, i) => <button key={x.nombre} type="button" aria-pressed={i === en} onClick={() => setEn(i)}><span>{x.nombre}</span><Curva patron={x} grafica={grafica} /></button>)}
            {leyenda}
          </div>
        </div>
      </div>
    </MarcoExplorar>
  );
}
