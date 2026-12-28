import { useId, useState } from 'preact/hooks';
import type { Caso, GraficaCurvas } from '../../../data/grafica.ts';
import type { Fuente } from '../../../data/leccion.ts';
import { Pestanas } from '../../Pestanas.tsx';
import { suavizar } from '../../transicion.ts';
import type { AlCitar } from '../Texto.tsx';
import { Comparacion } from './Comparacion.tsx';
import { DatosCaso } from './DatosCaso.tsx';
import { Hormonas } from './Hormonas.tsx';
import { LienzoCurvas } from './LienzoCurvas.tsx';
import { Marco } from './Marco.tsx';
import { Momentos } from './Momentos.tsx';

interface Props {
  grafica: GraficaCurvas;
  fuentes: Fuente[];
  alCitar: AlCitar;
}

/** Los textos del caso sustituyen a los generales. */
const textosDe = (g: GraficaCurvas, c: Caso) => ({
  titulo: c.titulo ?? g.titulo,
  leer: c.leer ?? g.leer,
  practica: c.practica ?? g.practica,
  practicaRespaldo: c.practicaRespaldo ?? g.practicaRespaldo,
});

const pasoInicial = (c: Caso | undefined): number => Math.max(0, c?.momentos.findIndex((m) => m.nombre === c.inicio) ?? 0);

/** Curvas y fases que se recorren momento a momento, con varios casos para comparar. */
export function Curvas({ grafica, fuentes, alCitar }: Props) {
  const id = `g${useId()}`;
  const [elegido, setElegido] = useState(grafica.casos[0]?.id ?? '');
  const [paso, setPaso] = useState(() => pasoInicial(grafica.casos[0]));
  // Vive fuera de los casos: al volver al de varias hormonas siguen las que se eligieron.
  const [visibles, setVisibles] = useState(grafica.visibles);
  const caso = grafica.casos.find((c) => c.id === elegido);
  const momento = caso?.momentos[paso];
  if (!caso || !momento) return null;

  const series = grafica.series.filter((s) => caso.curvas[s.id]);
  const conBotones = series.length > 1;
  const aLaVista = conBotones ? visibles : series.map((s) => s.id);
  const estados = Object.entries(momento.estados).filter(([serie]) => aLaVista.includes(serie));

  return (
    <Marco textos={textosDe(grafica, caso)} nota={caso.nota} fuentes={fuentes} alCitar={alCitar}
      frase={{ texto: momento.frase, respaldo: [...momento.respaldo, ...estados.flatMap(([, e]) => e.respaldo)] }}
      datos={<DatosCaso caso={caso} series={series} fuentes={fuentes} />}>
      <Pestanas id={id} etiqueta="Tipo de ciclo" opciones={grafica.casos} activa={elegido}
        alElegir={(nuevo) => suavizar(() => { setElegido(nuevo); setPaso(pasoInicial(grafica.casos.find((c) => c.id === nuevo))); })} />
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${elegido}`} class="figura-panel">
        {caso.comparar ? <Comparacion caso={caso} /> : (
          <div key={caso.id} class="figura-lienzo">
            <LienzoCurvas caso={caso} series={series} visibles={aLaVista} paso={paso} alElegir={setPaso} />
            <Momentos id={id} momentos={caso.momentos} series={series} paso={paso} alElegir={setPaso} />
          </div>
        )}
        {conBotones && (
          <Hormonas series={series} visibles={visibles} momento={momento}
            alCambiar={(s) => setVisibles((v) => (v.includes(s) ? v.filter((o) => o !== s) : [...v, s]))} />
        )}
      </div>
    </Marco>
  );
}
