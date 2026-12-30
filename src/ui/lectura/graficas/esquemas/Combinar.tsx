import { useState } from 'preact/hooks';
import type { GraficaCombinar } from '../../../../data/esquemas.ts';
import { Apilados } from '../explorar/Apilados.tsx';
import { MarcoExplorar, type PropsExplorar } from '../explorar/MarcoExplorar.tsx';

interface ElegirProps { titulo: string; opciones: string[]; en: number; alElegir: (i: number) => void }
const Elegir = ({ titulo, opciones, en, alElegir }: ElegirProps) => (
  <div class="combinar-elegir" role="group" aria-label={titulo} style={{ '--partes': opciones.length }}>
    <p aria-hidden="true">{titulo}</p>
    {opciones.map((o, i) => <button key={o} type="button" aria-pressed={i === en} onClick={() => alElegir(i)}>{o}</button>)}
  </div>
);

/** Dos elecciones arman una palabra, y la terminación lleva el color de lo que significa. */
export function Combinar(props: PropsExplorar<GraficaCombinar>) {
  const { filas, columnas, resultados } = props.grafica;
  const [fila, setFila] = useState(filas.opciones.length - 1);
  const [columna, setColumna] = useState(1);
  const todos = resultados.flat();
  return (
    <MarcoExplorar {...props}
      lamina={
        <ul class="lamina-combinar">
          {resultados.map((r, i) => <li key={filas.opciones[i]}><span>{filas.opciones[i]}</span>{r.map((x, j) => <strong key={x.final} data-llego={j === 1 || undefined}>{x.raiz}<b>{x.final}</b></strong>)}</li>)}
        </ul>
      }
      datos={todos.map((x) => ({ nombre: `${x.raiz}${x.final}`, texto: x.texto, respaldo: x.respaldo }))}>
      <div class="combinar">
        <div class="combinar-palabra" data-llego={columna === 1 || undefined}>
          <Apilados visto={fila * 2 + columna} textos={todos.map((x) => <><p data-largo={x.raiz.length + x.final.length > 11 || undefined}>{x.raiz}<b>{x.final}</b></p><p>{x.texto}</p></>)} />
        </div>
        <Elegir {...filas} en={fila} alElegir={setFila} />
        <Elegir {...columnas} en={columna} alElegir={setColumna} />
      </div>
    </MarcoExplorar>
  );
}
