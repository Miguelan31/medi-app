import type { Grafica } from '../../../data/grafica.ts';
import type { Fuente } from '../../../data/leccion.ts';
import type { AlCitar } from '../Texto.tsx';
import { Curvas } from './Curvas.tsx';
import { Parametros } from './Parametros.tsx';
import { Rangos } from './Rangos.tsx';
import '../grafico.css';
import './figura.css';

/** Elige la pieza según el tipo de gráfica. Se descarga aparte, solo al abrir una lección que la use. */
export function Figura({ grafica, ...resto }: { grafica: Grafica; fuentes: Fuente[]; alCitar: AlCitar }) {
  switch (grafica.tipo) {
    case 'curvas': return <Curvas grafica={grafica} {...resto} />;
    case 'parametros': return <Parametros grafica={grafica} {...resto} />;
    case 'rangos': return <Rangos grafica={grafica} {...resto} />;
  }
}

export { FiguraPregunta } from './FiguraPregunta.tsx';
