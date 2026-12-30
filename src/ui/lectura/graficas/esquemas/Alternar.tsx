import { useState } from 'preact/hooks';
import type { GraficaAlternar, Situacion } from '../../../../data/esquemas.ts';
import { Cuadro } from '../../Cuadro.tsx';
import { Apilados } from '../explorar/Apilados.tsx';
import { MarcoExplorar, type PropsExplorar } from '../explorar/MarcoExplorar.tsx';

const Cuadros = ({ situacion: { cuadros, boton }, imagen, total }: { situacion: Situacion; imagen: string; total: number }) => (
  <ul class="alternar-cuadros">
    {cuadros.map((c, i) => (
      <li key={i} data-mal={c.mal}>
        <Cuadro imagen={imagen} total={total} en={c.en} describe={`${boton}. ${c.nombre}: ${c.texto}`} />
        <strong>{c.nombre}</strong>
        {c.estado && <span class="alternar-estado">{c.estado}</span>}
        <span class="alternar-texto">{c.texto}</span>
      </li>
    ))}
  </ul>
);

const Final = ({ situacion: { final } }: { situacion: Situacion }) => <p class="alternar-final"><strong>{final.titulo}</strong><span>{final.texto}</span></p>;

/** Se cambia de una situación a otra y se ve qué pasa en cada cuadro. */
export function Alternar(props: PropsExplorar<GraficaAlternar>) {
  const { situaciones, imagen, cuadros, elige } = props.grafica;
  const [en, setEn] = useState(0);
  return (
    <MarcoExplorar {...props}
      lamina={
        <div class="lamina-alternar">
          {situaciones.map((s) => <section key={s.boton} data-llego={s.llego}><h4>{s.boton}</h4><Cuadros situacion={s} imagen={imagen} total={cuadros} /><Final situacion={s} /></section>)}
        </div>
      }
      datos={situaciones.map((s) => ({ nombre: s.boton, texto: `${s.cuadros.map((c) => `${c.nombre}: ${c.texto}`).join('. ')}. ${s.final.titulo}. ${s.final.texto}`, respaldo: s.respaldo }))}>
      <div class="escena escena-alternar">
        <div class="escena-dos" role="group" aria-label={elige} style={{ '--partes': situaciones.length }}>
          {situaciones.map((s, i) => <button key={s.boton} type="button" aria-pressed={i === en} onClick={() => setEn(i)}>{s.boton}</button>)}
        </div>
        <Apilados visto={en} textos={situaciones.map((s) => <div key={s.boton} class="alternar" data-llego={s.llego}><Cuadros situacion={s} imagen={imagen} total={cuadros} /><Final situacion={s} /></div>)} />
      </div>
    </MarcoExplorar>
  );
}
