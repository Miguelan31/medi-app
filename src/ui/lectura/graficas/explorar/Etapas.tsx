import { useState } from 'preact/hooks';
import type { Etapa, GraficaEtapas } from '../../../../data/explorar.ts';
import { Cuadro } from '../../Cuadro.tsx';
import { Apilados } from './Apilados.tsx';
import { MarcoExplorar, type PropsExplorar } from './MarcoExplorar.tsx';
import { Objeto } from './Objeto.tsx';

const Lamina = ({ grafica: { etapas, imagen, tiempo } }: { grafica: GraficaEtapas }) => (
  <div class="lamina-etapas" data-objetos={!imagen || undefined} style={{ '--etapas': etapas.length }}>
    <ol>
      {etapas.map((e, i) => (
        <li key={e.nombre} data-llego={e.llego}>
          {imagen ? <Cuadro imagen={imagen} total={etapas.length} en={i} numero={i + 1} /> : <Objeto nombre={e.objeto ?? ''} />}
          <p><strong>{imagen ? '' : `${i + 1}. `}{e.nombre}</strong><span>{e.corto}</span></p>
        </li>
      ))}
    </ol>
    {tiempo && <p><strong class="lamina-dato">{tiempo.dato}</strong> {tiempo.texto}</p>}
  </div>
);

/** Corchete que mide hasta dónde llega algo dentro del dibujo. */
const Alcance = ({ arriba, abajo, nombre }: NonNullable<Etapa['alcance']>) => (
  <span class="alcance" style={{ top: `${arriba}%`, height: `${abajo - arriba}%` }}><span>{nombre}</span></span>
);

const Texto = ({ etapa: e }: { etapa: Etapa }) => (
  <>
    <p class="escena-nombre"><strong>{e.nombre}</strong>{e.estado && <span data-llego={e.llego}>{e.estado}</span>}</p>
    <p class="escena-suave">{e.texto}</p>
    {e.clave && <p>{e.clave}</p>}
  </>
);

/** Se elige una etapa y el dibujo se desliza hasta ella. */
export function Etapas(props: PropsExplorar<GraficaEtapas>) {
  const { etapas, imagen, descripcion, tiempo } = props.grafica;
  const [en, setEn] = useState(0);
  const etapa = etapas[en]!;
  return (
    <MarcoExplorar {...props} lamina={<Lamina grafica={props.grafica} />}
      datos={[
        ...etapas.map((e) => ({ nombre: e.nombre, texto: `${e.texto} ${e.clave ?? ''}`.trim(), respaldo: e.respaldo })),
        ...(tiempo ? [{ nombre: 'Tiempo', texto: `${tiempo.dato} ${tiempo.texto}`, respaldo: tiempo.respaldo }] : []),
      ]}>
      <div class="escena escena-etapas">
        {imagen
          ? (
            <Cuadro imagen={imagen} total={etapas.length} en={en} describe={`${descripcion} ${etapa.nombre}.`}>
              {etapa.pines?.map((p) => (
                <span key={p.nombre} class="pin" data-hacia={p.hacia} style={{ left: `${p.x}%`, top: `${p.y}%` }}><span>{p.nombre}</span></span>
              ))}
              {etapa.alcance && <Alcance {...etapa.alcance} />}
            </Cuadro>
          )
          : <div class="escena-objeto"><Objeto key={etapa.objeto} nombre={etapa.objeto ?? ''} /></div>}
        <div class="escena-lado">
          <div class="escena-pasos" role="group" aria-label="Elige una etapa">
            {etapas.map((e, i) => (
              <button key={e.nombre} type="button" aria-pressed={i === en} aria-label={e.boton ? undefined : `${i + 1}. ${e.nombre}`} data-largo={(e.boton?.length ?? 0) > 6 || undefined} onClick={() => setEn(i)}>{e.boton ?? i + 1}</button>
            ))}
          </div>
          <Apilados textos={etapas.map((e) => <Texto key={e.nombre} etapa={e} />)} visto={en} />
        </div>
      </div>
    </MarcoExplorar>
  );
}
