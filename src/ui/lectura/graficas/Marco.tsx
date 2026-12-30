import type { ComponentChildren } from 'preact';
import type { Grafica, Respaldo } from '../../../data/grafica.ts';
import type { Fragmento, Fuente } from '../../../data/leccion.ts';
import { Desplegable } from '../../Desplegable.tsx';
import { Texto, type AlCitar } from '../Texto.tsx';

interface CitaProps {
  respaldo: Respaldo[];
  fuentes: Fuente[];
  alCitar: AlCitar;
}

/** Botón con los números de las fuentes de un dato, sin repetir y en orden. */
export function Citar({ respaldo, fuentes, alCitar }: CitaProps) {
  const ids = [...new Set(respaldo.map((r) => r.fuente))];
  const numeros = ids.map((id) => fuentes.findIndex((f) => f.id === id) + 1).sort((a, b) => a - b).join(', ');
  return (
    <button type="button" class="cita" onClick={() => alCitar(ids)} aria-label={`Ver ${ids.length > 1 ? 'fuentes' : 'fuente'} ${numeros}`}>
      {numeros}
    </button>
  );
}

/** Una frase seguida de sus fuentes, sin repetir. */
const conCitas = (texto: string, respaldo: Respaldo[]): Fragmento[] => [texto, { citas: [...new Set(respaldo.map((r) => r.fuente))] }];

interface Props {
  textos: Pick<Grafica, 'titulo' | 'leer' | 'practica' | 'practicaRespaldo'>;
  nota: string;
  fuentes: Fuente[];
  alCitar: AlCitar;
  /** El dibujo y sus controles. */
  children: ComponentChildren;
  /** Explica lo que se ve ahora mismo. Sin ella, el dibujo ya lo dice todo. */
  frase?: { texto: string; respaldo: Respaldo[] };
  /** Los mismos datos en texto, con su fuente y apartado. */
  datos: ComponentChildren;
}

/** Una sola tarjeta, siempre en este orden: conclusión, dibujo, qué se ve, para qué sirve y, cerrado, lo demás. */
export const Marco = ({ textos, nota, fuentes, alCitar, children, frase, datos }: Props) => (
  <figure class="figura panel-solido">
    <figcaption>{textos.titulo}</figcaption>
    {children}
    {frase && <p class="figura-frase" aria-live="polite"><Texto texto={conCitas(frase.texto, frase.respaldo)} fuentes={fuentes} alCitar={alCitar} /></p>}
    <p class="figura-practica">
      <strong>En la práctica</strong>
      <span><Texto texto={conCitas(textos.practica, textos.practicaRespaldo)} fuentes={fuentes} alCitar={alCitar} /></span>
    </p>
    <Desplegable clase="figura-detalles" titulo="Más detalles">
      <h4>Cómo leerla</h4>
      <p>{textos.leer}</p>
      <h4>Notas</h4>
      <p>{nota}</p>
      <h4>Datos y fuentes</h4>
      {datos}
    </Desplegable>
  </figure>
);

/** "Número y organización de la fuente, apartado", para la lista de datos. */
export const Apartados = ({ respaldo, fuentes }: { respaldo: Respaldo[]; fuentes: Fuente[] }) => (
  <span class="secundario">
    {respaldo.map((r) => `${fuentes.findIndex((f) => f.id === r.fuente) + 1}. ${fuentes.find((f) => f.id === r.fuente)?.organizacion.split(',')[0] ?? ''}${r.seccion ? `, ${r.seccion}` : ''}`).join(' · ')}
  </span>
);
