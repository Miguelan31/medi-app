import { useState } from 'preact/hooks';
import type { GraficaEscala, Tramo } from '../../../../data/esquemas.ts';
import { Cuadro } from '../../Cuadro.tsx';
import { Apilados } from '../explorar/Apilados.tsx';
import { MarcoExplorar, type PropsExplorar } from '../explorar/MarcoExplorar.tsx';

/** El tramo, pintado en su lugar del eje. Con pH, el color es el de ese punto de la tira. */
function Barra({ tramo, grafica: { eje, ph, linea } }: { tramo: Tramo; grafica: GraficaEscala }) {
  const parte = (v: number): number => ((v - eje.desde) / (eje.hasta - eje.desde)) * 100;
  const [a, ancho] = [parte(tramo.desde), parte(tramo.hasta) - parte(tramo.desde)];
  return (
    <span class="tramo-pista" data-cinta={ph ? 'ph' : undefined} aria-hidden="true">
      <span class="tramo-barra" data-cinta={ph ? 'ph' : tramo.cinta}
        style={{ left: `${a}%`, width: `${ancho}%`, ...(ph && { backgroundSize: `${10000 / ancho}% 100%`, backgroundPosition: `${(100 * a) / (100 - ancho)}% 0` }) }} />
      {linea && <i style={{ left: `${parte(linea.en)}%` }} />}
    </span>
  );
}

const Eje = ({ grafica: { eje, linea } }: { grafica: GraficaEscala }) => (
  <div class="tramo-eje" aria-hidden="true">
    <p>{eje.marcas.map((m) => <span key={m} style={{ left: `${((m - eje.desde) / (eje.hasta - eje.desde)) * 100}%` }}>{m}</span>)}</p>
    <p>{eje.extremos ? eje.extremos.map((x) => <span key={x}>{x}</span>) : <span>{eje.nombre}</span>}</p>
    {linea && <p class="tramo-linea">{linea.nombre}</p>}
  </div>
);

/** Todos los tramos sobre un mismo eje. Al tocar uno, dice qué significa. */
export function Escala(props: PropsExplorar<GraficaEscala>) {
  const { grafica } = props;
  const { tramos, imagen, cuadros = 0, elige, inicio } = grafica;
  const [en, setEn] = useState(Math.max(0, tramos.findIndex((t) => t.nombre === inicio)));
  const tramo = tramos[en]!;
  return (
    <MarcoExplorar {...props}
      lamina={
        <div class="lamina-escala">
          <ul>{tramos.map((t) => <li key={t.nombre}><p><strong>{t.nombre}</strong><strong>{t.valor}</strong></p><Barra tramo={t} grafica={grafica} /><p>{t.texto}</p></li>)}</ul>
          <Eje grafica={grafica} />
        </div>
      }
      datos={tramos.map((t) => ({ nombre: t.nombre, texto: `${t.valor}. ${t.texto}`, respaldo: t.respaldo }))}>
      <div class="escena escena-escala" data-dibujo={Boolean(imagen) || undefined}>
        {imagen && <Cuadro imagen={imagen} total={cuadros} en={tramo.en ?? 0} describe={tramo.rotulo ?? tramo.nombre}>{tramo.rotulo && <span class="escena-rotulo">{tramo.rotulo}</span>}</Cuadro>}
        <div class="escena-lado">
          <Apilados visto={en} textos={tramos.map((t) => <><p class="escena-nombre"><strong>{t.valor}</strong></p><p>{t.texto}</p></>)} />
          <div class="escala-filas" role="group" aria-label={elige}>
            {tramos.map((t, i) => (
              <button key={t.nombre} type="button" aria-pressed={i === en} onClick={() => setEn(i)}><span>{t.nombre}</span><Barra tramo={t} grafica={grafica} /></button>
            ))}
            <Eje grafica={grafica} />
          </div>
        </div>
      </div>
    </MarcoExplorar>
  );
}
