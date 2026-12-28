import { useState } from 'preact/hooks';
import type { GraficaRangos, Rango } from '../../../data/grafica.ts';
import type { Fuente } from '../../../data/leccion.ts';
import type { AlCitar } from '../Texto.tsx';
import { Apartados, Citar, Marco } from './Marco.tsx';

interface Props {
  grafica: GraficaRangos;
  fuentes: Fuente[];
  alCitar: AlCitar;
}

/** Dónde cae un ejemplo respecto a un rango, con sus extremos incluidos. */
export const ubicar = (valor: number, { desde, hasta }: Rango): 'dentro' | 'menor' | 'mayor' =>
  valor < desde ? 'menor' : valor > hasta ? 'mayor' : 'dentro';

const coma = (n: number): string => String(n).replace('.', ',');

/** Barras en una misma escala. Con ejemplos, una línea muestra dónde cae el valor elegido. */
export function Rangos({ grafica, fuentes, alCitar }: Props) {
  const { eje, rangos, ejemplos, unidad } = grafica;
  const [ejemplo, setEjemplo] = useState(ejemplos?.valores[0]);
  const [abierto, setAbierto] = useState<string>();
  const en = (valor: number): string => `${((valor - eje.desde) / (eje.hasta - eje.desde)) * 100}%`;

  return (
    <Marco grafica={grafica} fuentes={fuentes} alCitar={alCitar} datos={
      <ul>
        {rangos.map((r) => (
          <li key={r.id}><strong>{r.nombre}.</strong> {r.detalle} <Apartados respaldo={r.respaldo} fuentes={fuentes} /></li>
        ))}
      </ul>
    }>
      {ejemplos && (
        <fieldset class="ejemplos">
          <legend>{ejemplos.pregunta}</legend>
          {ejemplos.valores.map((v) => (
            <label key={v}>
              <input type="radio" name="ejemplo" checked={v === ejemplo} onChange={() => setEjemplo(v)} /><span>{v} {unidad}</span>
            </label>
          ))}
        </fieldset>
      )}
      <div class="rangos">
        {rangos.map((r) => {
          const lugar = ejemplo === undefined ? undefined : ubicar(ejemplo, r);
          const barra = (
            <span class="rango-pista" aria-hidden="true">
              <span class="rango-barra" style={{ left: en(r.desde), right: `calc(100% - ${en(r.hasta)})` }} />
              {r.promedio !== undefined && <span class="rango-promedio" style={{ left: en(r.promedio) }} />}
              {ejemplo !== undefined && <span class={`rango-ejemplo rango-${lugar}`} style={{ left: en(ejemplo) }} />}
              <span class="rango-extremo" style={{ left: en(r.desde) }}>{r.desde}</span>
              <span class="rango-extremo" style={{ left: en(r.hasta) }}>{r.hasta}</span>
              {r.promedio !== undefined && <span class="rango-extremo rango-media" style={{ left: en(r.promedio) }}>{coma(r.promedio)}</span>}
            </span>
          );
          return (
            <div key={r.id} class="rango">
              {ejemplos ? <strong>{r.nombre}</strong> : null}
              {ejemplos ? barra : (
                <button type="button" aria-expanded={abierto === r.id} onClick={() => setAbierto(abierto === r.id ? undefined : r.id)}>
                  <strong>{r.nombre}</strong>{barra}
                </button>
              )}
              {!ejemplos && abierto === r.id && <p>{r.detalle} <Citar respaldo={r.respaldo} fuentes={fuentes} alCitar={alCitar} /></p>}
            </div>
          );
        })}
        <div class="rango-eje" aria-hidden="true">{eje.marcas.map((m) => <span key={m} style={{ left: en(m) }}>{m}</span>)}</div>
        <p class="rango-unidad" aria-hidden="true">{unidad}</p>
      </div>
      {ejemplos && ejemplo !== undefined && (
        <ul class="veredicto" aria-live="polite">
          {rangos.map((r) => {
            const lugar = ubicar(ejemplo, r);
            return (
              <li key={r.id} class={`veredicto-${lugar}`}>
                <span>{r.nombre}</span>
                <span><strong>{ejemplo} {unidad}: {ejemplos[lugar]}</strong> <Citar respaldo={r.respaldo} fuentes={fuentes} alCitar={alCitar} /></span>
              </li>
            );
          })}
        </ul>
      )}
      <p class="figura-nota">{grafica.nota}</p>
    </Marco>
  );
}
