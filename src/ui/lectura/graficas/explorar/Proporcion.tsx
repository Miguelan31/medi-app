import { useState } from 'preact/hooks';
import { conComa, type GraficaProporcion } from '../../../../data/explorar.ts';
import { MarcoExplorar, type PropsExplorar } from './MarcoExplorar.tsx';
import { Objeto } from './Objeto.tsx';

/** Cien personas. La última en llenarse puede ir a medias: 0,1 también se ve. */
const Cien = ({ valor, describe }: { valor: number; describe: string }) => (
  <svg class="cien" viewBox="0 0 460 150" role="img" aria-label={describe}>
    {Array.from({ length: 100 }, (_, i) => (
      <path key={i} data-lleno={i < Math.floor(valor) ? 'si' : i < valor ? 'parte' : undefined} transform={`translate(${(i % 20) * 23 + 1.5} ${Math.floor(i / 20) * 30 + 1})`}
        d="M10 1.2c-3.2 0-5 2.3-5 5.2 0 2.2-.3 4-1.2 5.4 1 .7 2.1 1 3.2 1.1v1.3C3.6 15.2 1.4 17.6 1 25h18c-.4-7.4-2.6-9.8-6-10.8v-1.3c1.1-.1 2.2-.4 3.2-1.1-.9-1.4-1.2-3.2-1.2-5.4 0-2.9-1.8-5.2-5-5.2z" />
    ))}
  </svg>
);

function Lamina({ grafica: { metodos, grupos, usos, que, referencia } }: { grafica: GraficaProporcion }) {
  const mayor = Math.max(...metodos.map((m) => m.valores[0]));
  return (
    <div class="lamina-barras">
      <p>{`${que}, ${usos[0].frase}.`}</p>
      {grupos.map((g, i) => (
        <section key={g} data-grupo={i + 1}>
          <h4>{g}</h4>
          <ul>
            {metodos.filter((m) => m.grupo === i).map((m) => (
              <li key={m.nombre}><Objeto nombre={m.objeto} /><p>{m.nombre}<span><i data-cinta={(['verde', 'oro', 'rosa'] as const)[i]} style={{ '--largo': m.valores[0] / mayor }} /><strong>{conComa(m.valores[0])}</strong></span></p></li>
            ))}
          </ul>
        </section>
      ))}
      <p>{referencia.texto}</p>
    </div>
  );
}

/** Se elige un método y se ve cuántas de cada 100, en la vida real y con uso perfecto. */
export function Proporcion(props: PropsExplorar<GraficaProporcion>) {
  const { metodos, usos, unidad, elige, inicio, distancia, referencia } = props.grafica;
  const elegibles = metodos.filter((m) => m.valores[1] !== undefined);
  const [en, setEn] = useState(Math.max(0, elegibles.findIndex((m) => m.nombre === inicio)));
  const [uso, setUso] = useState<0 | 1>(0);
  const metodo = elegibles[en]!;
  const valor = metodo.valores[uso]!;
  const resta = metodo.valores[0] - metodo.valores[1]!;
  return (
    <MarcoExplorar {...props} lamina={<Lamina grafica={props.grafica} />}
      datos={[
        ...metodos.map((m) => ({ nombre: m.nombre, texto: `${usos.flatMap((u, i) => (m.valores[i] === undefined ? [] : `${conComa(m.valores[i])} ${unidad} ${u.frase}`)).join('; ')}.`, respaldo: m.respaldo })),
        { nombre: 'Dos cifras', texto: `${distancia.mucha}`, respaldo: distancia.respaldo },
        { nombre: 'Para comparar', texto: referencia.texto, respaldo: referencia.respaldo },
      ]}>
      <div class="escena escena-proporcion">
        <div class="fichas-objeto" role="group" aria-label={elige}>
          {elegibles.map((m, i) => <button key={m.nombre} type="button" aria-pressed={i === en} onClick={() => setEn(i)}><Objeto nombre={m.objeto} />{m.nombre}</button>)}
        </div>
        <div class="escena-lado">
          <p class="escena-cifra" aria-live="polite"><strong>{conComa(valor)}</strong> <span>{unidad}, {usos[uso].frase}</span></p>
          <Cien valor={valor} describe={`${metodo.nombre}: ${conComa(valor)} ${unidad}`} />
          <div class="escena-dos" role="group" aria-label="Cómo se usa">
            {usos.map((u, i) => <button key={u.boton} type="button" aria-pressed={i === uso} onClick={() => setUso(i as 0 | 1)}>{u.boton}</button>)}
          </div>
          <p class="escena-lectura">{resta < 0.05 ? distancia.igual : resta < 1 ? distancia.poca : distancia.mucha}</p>
        </div>
      </div>
    </MarcoExplorar>
  );
}
