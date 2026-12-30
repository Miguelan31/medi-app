import { useState } from 'preact/hooks';
import { fraseDeValor, nombreEn, type GraficaRangos } from '../../../data/grafica.ts';
import type { Fuente } from '../../../data/leccion.ts';
import type { AlCitar } from '../Texto.tsx';
import { Barras } from './Barras.tsx';
import { ElegirValor } from './ElegirValor.tsx';
import { Apartados, Citar, Marco } from './Marco.tsx';

interface Props {
  grafica: GraficaRangos;
  fuentes: Fuente[];
  alCitar: AlCitar;
}

/** Cómo llama ese rango al valor elegido. */
const Veredicto = ({ nombre, dentro }: { nombre: string; dentro: boolean }) => (
  <span class="veredicto" data-dentro={dentro || undefined}>
    <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d={dentro ? 'M2 6.5L5 9.5 10.5 3' : 'M2.5 2.5l7 7M9.5 2.5l-7 7'} /></svg>
    {nombre}
  </span>
);

/** Barras en una misma escala. Con ejemplos, se elige un valor y cada rango dice cómo lo llama. */
export function Rangos({ grafica, fuentes, alCitar }: Props) {
  const { rangos, ejemplos, eje, unidad } = grafica;
  const [valor, setValor] = useState(ejemplos?.valores[0]);
  return (
    <Marco textos={grafica} nota={grafica.nota} fuentes={fuentes} alCitar={alCitar}
      frase={valor !== undefined
        ? { texto: fraseDeValor(grafica, valor), respaldo: rangos.flatMap((r) => r.respaldo) }
        : { texto: grafica.frase ?? '', respaldo: grafica.fraseRespaldo ?? [] }}
      datos={
        <ul>
          {rangos.map((r) => (
            <li key={r.id}><strong>{r.nombre}.</strong> {r.detalle} <Apartados respaldo={r.respaldo} fuentes={fuentes} /></li>
          ))}
        </ul>
      }>
      {ejemplos && valor !== undefined && (
        <ElegirValor pregunta={ejemplos.pregunta} atajos={ejemplos.valores} unidad={unidad} desde={eje.desde} hasta={eje.hasta} valor={valor} alElegir={setValor} />
      )}
      <Barras grafica={grafica} valor={valor}
        cita={(r) => <Citar respaldo={r.respaldo} fuentes={fuentes} alCitar={alCitar} />}
        alLado={(r) => valor !== undefined && <Veredicto nombre={nombreEn(r, valor)} dentro={valor >= r.desde && valor <= r.hasta} />} />
    </Marco>
  );
}
