import { useState } from 'preact/hooks';
import type { GraficaEtapas } from '../../../../data/explorar.ts';
import { MarcoExplorar, type PropsExplorar } from './MarcoExplorar.tsx';
import { Cuadro } from './Cuadro.tsx';

const Lamina = ({ grafica: { etapas, imagen, tiempo } }: { grafica: GraficaEtapas }) => (
  <div class="lamina-etapas">
    <ol>
      {etapas.map((e, i) => (
        <li key={e.nombre} data-llego={e.llego}>
          <Cuadro imagen={imagen} total={etapas.length} en={i} numero={i + 1} />
          <p><strong>{e.nombre}</strong><span>{e.corto}</span></p>
        </li>
      ))}
    </ol>
    {tiempo && <p><strong class="lamina-dato">{tiempo.dato}</strong> {tiempo.texto}</p>}
  </div>
);

/** Se elige una etapa y el dibujo se desliza hasta ella. */
export function Etapas(props: PropsExplorar<GraficaEtapas>) {
  const { etapas, imagen, descripcion, tiempo } = props.grafica;
  const [en, setEn] = useState(0);
  const etapa = etapas[en]!;
  return (
    <MarcoExplorar {...props} lamina={<Lamina grafica={props.grafica} />}
      datos={[
        ...etapas.map((e) => ({ nombre: e.nombre, texto: `${e.texto} ${e.clave}`, respaldo: e.respaldo })),
        ...(tiempo ? [{ nombre: 'Tiempo', texto: `${tiempo.dato} ${tiempo.texto}`, respaldo: tiempo.respaldo }] : []),
      ]}>
      <div class="escena escena-etapas">
        <Cuadro imagen={imagen} total={etapas.length} en={en} describe={`${descripcion} ${etapa.nombre}.`}>
          {etapa.pines.map((p) => (
            <span key={p.nombre} class="pin" data-hacia={p.hacia} style={{ left: `${p.x}%`, top: `${p.y}%` }}><span>{p.nombre}</span></span>
          ))}
        </Cuadro>
        <div class="escena-lado">
          <div class="escena-pasos" role="group" aria-label="Elige una etapa">
            {etapas.map((e, i) => <button key={e.nombre} type="button" aria-pressed={i === en} aria-label={`${i + 1}. ${e.nombre}`} onClick={() => setEn(i)}>{i + 1}</button>)}
          </div>
          {/* Todas ocupan el mismo sitio: el alto es el de la más larga y lo de abajo no se mueve. */}
          <div class="escena-textos" aria-live="polite">
            {etapas.map((e, i) => (
              <div key={e.nombre} data-visto={i === en || undefined}>
                <p class="escena-nombre"><strong>{e.nombre}</strong><span data-llego={e.llego}>{e.estado}</span></p>
                <p class="escena-suave">{e.texto}</p>
                <p>{e.clave}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MarcoExplorar>
  );
}
