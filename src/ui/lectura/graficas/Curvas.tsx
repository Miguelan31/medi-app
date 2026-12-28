import { useId, useState } from 'preact/hooks';
import { ESTADOS, type Caso, type Estado, type GraficaCurvas, type Momento, type Serie } from '../../../data/grafica.ts';
import type { Fuente } from '../../../data/leccion.ts';
import { Pestanas } from '../../Pestanas.tsx';
import type { AlCitar } from '../Texto.tsx';
import { LienzoCurvas } from './LienzoCurvas.tsx';
import { Apartados, Citar, Marco } from './Marco.tsx';

interface Props {
  grafica: GraficaCurvas;
  fuentes: Fuente[];
  alCitar: AlCitar;
}

const textoEstado = (serie: Serie, estado: Estado): string =>
  serie.masculino ? ESTADOS[estado].replace(/a$/, 'o') : ESTADOS[estado];

const describir = (series: Serie[], m: Momento): string =>
  [m.nombre, ...series.flatMap((s) => {
    const dato = m.estados[s.id];
    return dato ? `${s.nombre}: ${textoEstado(s, dato.estado).toLowerCase()}` : [];
  })].join('. ');

const Datos = ({ caso, series, fuentes }: { caso: Caso; series: Serie[]; fuentes: Fuente[] }) => (
  <>
    <h4>Fases</h4>
    <ul>
      {[...caso.arriba, ...caso.abajo].map((b) => (
        <li key={b.titulo}><strong>{b.titulo}.</strong> {b.tramos.map((t) => t.nombre).join(', ')}. <Apartados respaldo={b.respaldo} fuentes={fuentes} /></li>
      ))}
    </ul>
    {caso.momentos.map((m) => (
      <div key={m.nombre}>
        <h4>{m.nombre}</h4>
        <p>{m.frase} <Apartados respaldo={m.respaldo} fuentes={fuentes} /></p>
        <ul>
          {series.map((s) => {
            const dato = m.estados[s.id];
            return dato && (
              <li key={s.id}><strong>{s.nombre}:</strong> {textoEstado(s, dato.estado).toLowerCase()}. <Apartados respaldo={dato.respaldo} fuentes={fuentes} /></li>
            );
          })}
        </ul>
      </div>
    ))}
  </>
);

/** Los textos del caso sustituyen a los generales. */
const textosDe = (g: GraficaCurvas, c: Caso): GraficaCurvas => ({
  ...g,
  titulo: c.titulo ?? g.titulo,
  leer: c.leer ?? g.leer,
  ...(c.practica && c.practicaRespaldo && { practica: c.practica, practicaRespaldo: c.practicaRespaldo }),
});

const pasoInicial = (c: Caso | undefined): number => Math.max(0, c?.momentos.findIndex((m) => m.nombre === c.inicio) ?? 0);

/** Fases y curvas que se recorren momento a momento, con varios casos para comparar. */
export function Curvas({ grafica, fuentes, alCitar }: Props) {
  const id = `g${useId()}`;
  const [elegido, setElegido] = useState(grafica.casos[0]?.id ?? '');
  const [paso, setPaso] = useState(() => pasoInicial(grafica.casos[0]));
  const [ocultas, setOcultas] = useState<string[]>([]);
  const caso = grafica.casos.find((c) => c.id === elegido);
  const momento = caso?.momentos[paso];
  if (!caso || !momento) return null;

  const conCurva = grafica.series.filter((s) => caso.curvas[s.id]);
  const sinDato = conCurva.filter((s) => !momento.estados[s.id]);
  const cambiar = (serie: string): void =>
    setOcultas(ocultas.includes(serie) ? ocultas.filter((o) => o !== serie) : [...ocultas, serie]);

  return (
    <Marco grafica={textosDe(grafica, caso)} fuentes={fuentes} alCitar={alCitar} datos={<Datos caso={caso} series={conCurva} fuentes={fuentes} />}>
      <Pestanas id={id} etiqueta="Tipo de ciclo" opciones={grafica.casos} activa={elegido}
        alElegir={(nuevo) => { setElegido(nuevo); setPaso(pasoInicial(grafica.casos.find((c) => c.id === nuevo))); }} />
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${elegido}`} class="figura-panel">
        <LienzoCurvas caso={caso} series={conCurva} ocultas={ocultas} momento={momento} alElegir={setPaso} />
        <input type="range" class="deslizador" min="0" max={caso.momentos.length - 1} step="1" value={paso}
          aria-label="Momento del ciclo" aria-valuetext={describir(grafica.series, momento)}
          onInput={(e) => setPaso(Number(e.currentTarget.value))} />
        <div class="momento">
          <p class="secundario">Momento {paso + 1} de {caso.momentos.length}</p>
          <h4>{momento.nombre}</h4>
          <p>{momento.frase} <Citar respaldo={[...momento.respaldo, ...Object.values(momento.estados).flatMap((e) => e.respaldo)]} fuentes={fuentes} alCitar={alCitar} /></p>
        </div>
        {conCurva.length > 0 && (
          <div class="hormonas">
            {conCurva.map((s) => {
              const dato = momento.estados[s.id];
              const oculta = ocultas.includes(s.id);
              return dato && (
                <button key={s.id} type="button" class={oculta ? 'hormona hormona-oculta' : 'hormona'} onClick={() => cambiar(s.id)}>
                  <span class={`serie-texto-${s.estilo}`}>{s.nombre}</span>
                  <strong>{textoEstado(s, dato.estado)}</strong>
                  <span class="hormona-accion">{oculta ? 'Mostrar curva' : 'Ocultar curva'}</span>
                </button>
              );
            })}
          </div>
        )}
        {sinDato.length > 0 && (
          <p class="figura-nota">{sinDato.map((s) => s.nombre).join(' y ')}: las fuentes consultadas no describen este momento.</p>
        )}
        <p class="figura-nota">{caso.nota}</p>
      </div>
    </Marco>
  );
}
