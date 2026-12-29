import { useId, useState } from 'preact/hooks';
import type { GraficaRangos } from '../../../data/grafica.ts';
import type { Fuente } from '../../../data/leccion.ts';
import type { AlCitar } from '../Texto.tsx';
import { Barras } from './Barras.tsx';
import { Apartados, Citar, Marco } from './Marco.tsx';

interface Props {
  grafica: GraficaRangos;
  fuentes: Fuente[];
  alCitar: AlCitar;
}

/** El resultado del ejemplo, junto a su barra. */
const Veredicto = ({ dentro }: { dentro: boolean }) => (
  <span class={dentro ? 'veredicto veredicto-dentro' : 'veredicto'}>
    <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d={dentro ? 'M2 6.5L5 9.5 10.5 3' : 'M2.5 2.5l7 7M9.5 2.5l-7 7'} /></svg>
    {dentro ? 'Dentro' : 'Fuera'}
  </span>
);

/** Barras en una misma escala. Con ejemplos, una línea muestra dónde cae el valor elegido. */
export function Rangos({ grafica, fuentes, alCitar }: Props) {
  const { rangos, ejemplos, unidad } = grafica;
  const id = useId();
  const [ejemplo, setEjemplo] = useState(ejemplos?.valores[0]);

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
      <Barras grafica={grafica} valor={ejemplo?.valor}
        cita={(r) => <Citar respaldo={r.respaldo} fuentes={fuentes} alCitar={alCitar} />}
        alLado={(r) => ejemplo && <Veredicto dentro={ejemplo.valor >= r.desde && ejemplo.valor <= r.hasta} />} />
    </Marco>
  );
}
