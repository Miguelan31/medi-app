import type { Grafica } from '../../../data/grafica.ts';
import type { Fuente } from '../../../data/leccion.ts';
import type { AlCitar } from '../Texto.tsx';
import { Curvas } from './Curvas.tsx';
import { Rangos } from './Rangos.tsx';
import '../grafico.css';
import './figura.css';

/** Elige la pieza según el tipo de gráfica. Se descarga aparte, solo al abrir una lección que la use. */
export const Figura = ({ grafica, ...resto }: { grafica: Grafica; fuentes: Fuente[]; alCitar: AlCitar }) =>
  grafica.tipo === 'curvas' ? <Curvas grafica={grafica} {...resto} /> : <Rangos grafica={grafica} {...resto} />;

export { FiguraPregunta } from './FiguraPregunta.tsx';
