import type { Grafica } from '../../../data/grafica.ts';
import type { Fuente } from '../../../data/leccion.ts';
import type { AlCitar } from '../Texto.tsx';
import { Curvas } from './Curvas.tsx';
import { Decidir } from './explorar/Decidir.tsx';
import { Etapas } from './explorar/Etapas.tsx';
import { Plazos } from './explorar/Plazos.tsx';
import { Proporcion } from './explorar/Proporcion.tsx';
import { Reto } from './explorar/Reto.tsx';
import { Esquema } from './esquemas/Esquema.tsx';
import { Parametros } from './Parametros.tsx';
import { Rangos } from './Rangos.tsx';
import '../grafico.css';
import './figura.css';
import './explorar/escena.css';
import './explorar/caso.css';
import './explorar/lamina.css';
import './explorar/reto.css';

/** Elige la pieza según el tipo de gráfica. Se descarga aparte, solo al abrir una lección que la use. */
export function Figura({ grafica, ...resto }: { grafica: Grafica; fuentes: Fuente[]; alCitar: AlCitar }) {
  switch (grafica.tipo) {
    case 'curvas': return <Curvas grafica={grafica} {...resto} />;
    case 'parametros': return <Parametros grafica={grafica} {...resto} />;
    case 'etapas': return <Etapas grafica={grafica} {...resto} />;
    case 'decidir': return <Decidir grafica={grafica} {...resto} />;
    case 'proporcion': return <Proporcion grafica={grafica} {...resto} />;
    case 'plazos': return <Plazos grafica={grafica} {...resto} />;
    case 'reto': return <Reto grafica={grafica} {...resto} />;
    case 'alternar': case 'escala': case 'patrones': case 'reparto': case 'combinar': return <Esquema grafica={grafica} {...resto} />;
    case 'rangos': return <Rangos grafica={grafica} {...resto} />;
  }
}

export { FiguraPregunta } from './FiguraPregunta.tsx';
