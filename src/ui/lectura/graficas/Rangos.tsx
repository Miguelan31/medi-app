import { useId, useState } from 'preact/hooks';
import type { GraficaRangos } from '../../../data/grafica.ts';
import type { Fuente } from '../../../data/leccion.ts';
import type { AlCitar } from '../Texto.tsx';
import { Apartados, Citar, Marco } from './Marco.tsx';

interface Props {
  grafica: GraficaRangos;
  fuentes: Fuente[];
  alCitar: AlCitar;
}

const coma = (n: number): string => String(n).replace('.', ',');

/** El resultado del ejemplo, junto a su barra. */
const Veredicto = ({ dentro }: { dentro: boolean }) => (
  <span class={dentro ? 'veredicto veredicto-dentro' : 'veredicto'}>
    <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d={dentro ? 'M2 6.5L5 9.5 10.5 3' : 'M2.5 2.5l7 7M9.5 2.5l-7 7'} /></svg>
    {dentro ? 'Dentro' : 'Fuera'}
  </span>
);

/** Barras en una misma escala. Con ejemplos, una línea muestra dónde cae el valor elegido. */
export function Rangos({ grafica, fuentes, alCitar }: Props) {
  const { eje, rangos, ejemplos, unidad } = grafica;
  const id = useId();
  const [ejemplo, setEjemplo] = useState(ejemplos?.valores[0]);
  const parte = (valor: number): number => ((valor - eje.desde) / (eje.hasta - eje.desde)) * 100;
  const en = (valor: number): string => `${parte(valor)}%`;

  return (
    <Marco textos={grafica} nota={grafica.nota} fuentes={fuentes} alCitar={alCitar}
      frase={ejemplo
        ? { texto: ejemplo.frase, respaldo: rangos.flatMap((r) => r.respaldo) }
        : { texto: grafica.frase ?? '', respaldo: grafica.fraseRespaldo ?? [] }}
      datos={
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
            <label key={v.valor}>
              <input type="radio" name={`${id}-ejemplo`} checked={v === ejemplo} onChange={() => setEjemplo(v)} /><span>{v.valor} {unidad}</span>
            </label>
          ))}
        </fieldset>
      )}
      <div class="rangos">
        {rangos.map((r) => (
          <div key={r.id} class="rango">
            <p class="rango-nombre">
              <span><strong>{r.nombre}</strong> <Citar respaldo={r.respaldo} fuentes={fuentes} alCitar={alCitar} /></span>
              {ejemplo && <Veredicto dentro={ejemplo.valor >= r.desde && ejemplo.valor <= r.hasta} />}
              {r.promedio !== undefined && <span>promedio {coma(r.promedio)} {unidad}</span>}
            </p>
            <span class="rango-pista" aria-hidden="true">
              <span class="rango-barra" style={{ left: en(r.desde), right: `calc(100% - ${en(r.hasta)})` }} />
              {r.promedio !== undefined && <span class="rango-promedio" style={{ left: en(r.promedio) }} />}
              {ejemplo && <span class="rango-ejemplo" style={{ '--en': parte(ejemplo.valor) }} />}
              {[r.desde, r.hasta].map((v) => <span key={v} class="rango-extremo" style={{ left: en(v) }}>{v}</span>)}
            </span>
          </div>
        ))}
        <div class="rango-eje" aria-hidden="true">{eje.marcas.map((m) => <span key={m} style={{ left: en(m) }}>{m}</span>)}</div>
        <p class="rango-unidad" aria-hidden="true">{unidad}</p>
      </div>
    </Marco>
  );
}
