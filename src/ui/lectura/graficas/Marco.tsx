import type { ComponentChildren } from 'preact';
import type { Grafica, Respaldo } from '../../../data/grafica.ts';
import type { Fuente } from '../../../data/leccion.ts';
import type { AlCitar } from '../Texto.tsx';

/** Quita repetidas y ordena por su número en la lista de fuentes. */
export const idsDe = (respaldo: Respaldo[]): string[] => [...new Set(respaldo.map((r) => r.fuente))];

interface CitaProps {
  respaldo: Respaldo[];
  fuentes: Fuente[];
  alCitar: AlCitar;
}

/** Botón con los números de las fuentes de un dato. */
export function Citar({ respaldo, fuentes, alCitar }: CitaProps) {
  const ids = idsDe(respaldo);
  const numeros = ids.map((id) => fuentes.findIndex((f) => f.id === id) + 1).sort((a, b) => a - b).join(', ');
  return (
    <button type="button" class="cita" onClick={() => alCitar(ids)} aria-label={`Ver ${ids.length > 1 ? 'fuentes' : 'fuente'} ${numeros}`}>
      {numeros}
    </button>
  );
}

interface Props {
  grafica: Grafica;
  fuentes: Fuente[];
  alCitar: AlCitar;
  children: ComponentChildren;
  /** Los mismos datos en texto, con su fuente y apartado. */
  datos: ComponentChildren;
}

/** Tarjeta común: conclusión, gráfica, cómo leerla, para qué sirve y los datos en texto. */
export const Marco = ({ grafica, fuentes, alCitar, children, datos }: Props) => (
  <figure class="figura">
    <div class="panel-solido figura-tarjeta">
      <figcaption>{grafica.titulo}</figcaption>
      {children}
      <details class="figura-datos"><summary>Ver los datos y sus fuentes</summary>{datos}</details>
    </div>
    <div class="figura-notas">
      <p class="panel-solido"><strong>Cómo leerla</strong>{grafica.leer}</p>
      <p class="panel-solido">
        <strong>En la práctica</strong>
        <span>{grafica.practica} <Citar respaldo={grafica.practicaRespaldo} fuentes={fuentes} alCitar={alCitar} /></span>
      </p>
    </div>
  </figure>
);

/** "Título de la fuente: apartado", para la lista de datos. */
export const Apartados = ({ respaldo, fuentes }: { respaldo: Respaldo[]; fuentes: Fuente[] }) => (
  <span class="secundario">
    {respaldo.map((r) => `${fuentes.findIndex((f) => f.id === r.fuente) + 1}. ${fuentes.find((f) => f.id === r.fuente)?.organizacion.split(',')[0] ?? ''}, ${r.seccion}`).join(' · ')}
  </span>
);
