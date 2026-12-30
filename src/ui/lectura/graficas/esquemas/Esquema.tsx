import type { GraficaEsquema } from '../../../../data/esquemas.ts';
import type { PropsExplorar } from '../explorar/MarcoExplorar.tsx';
import { Alternar } from './Alternar.tsx';
import { Combinar } from './Combinar.tsx';
import { Escala } from './Escala.tsx';
import { Patrones } from './Patrones.tsx';
import { Reparto } from './Reparto.tsx';
import './esquemas.css';
import './laminas-esquemas.css';

/** Elige la pieza según el modelo de esquema. */
export function Esquema({ grafica, ...resto }: PropsExplorar<GraficaEsquema>) {
  switch (grafica.tipo) {
    case 'alternar': return <Alternar grafica={grafica} {...resto} />;
    case 'escala': return <Escala grafica={grafica} {...resto} />;
    case 'patrones': return <Patrones grafica={grafica} {...resto} />;
    case 'reparto': return <Reparto grafica={grafica} {...resto} />;
    case 'combinar': return <Combinar grafica={grafica} {...resto} />;
  }
}
