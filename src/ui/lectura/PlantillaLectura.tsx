import type { ComponentChildren, Ref } from 'preact';
import { useRef } from 'preact/hooks';
import { useAlto, useTinte } from '../flotante.ts';
import { Icono } from '../Icono.tsx';
import './lectura.css';

interface Props {
  materia: string;
  volver: { href: string; texto: string };
  titulo: string;
  encabezado: ComponentChildren;
  indice: ComponentChildren;
  children: ComponentChildren;
  /** Muestra cuánto se ha leído: quien la usa escribe el porcentaje. */
  leido: Ref<HTMLSpanElement>;
  texto: Ref<HTMLElement>;
}

/** Distribución de la pantalla de lectura. No conoce los datos ni cómo se guardan. */
export function PlantillaLectura({ materia, volver, titulo, encabezado, indice, children, leido, texto }: Props) {
  const barra = useRef<HTMLDivElement>(null);
  useAlto(barra, '--alto-arriba');
  useTinte('solido');
  return (
  <div class="lectura-pagina" data-materia={materia}>
    <div ref={barra} class="lectura-barra vidrio">
      <a href={volver.href}><Icono nombre="atras" /><span class="lectura-volver">{volver.texto}</span></a>
      <span class="lectura-nombre" aria-hidden="true">{titulo}</span>
      <span ref={leido} class="lectura-leido" aria-hidden="true">0 %</span>
    </div>
    <article ref={texto} class="hoja">
      <header class="hoja-encabezado">{encabezado}</header>
      {children}
    </article>
    <div class="lectura-indice">{indice}</div>
  </div>
  );
}

interface ApartadoProps {
  id: string;
  titulo: string;
  children: ComponentChildren;
}

export const Apartado = ({ id, titulo, children }: ApartadoProps) => (
  <section class="apartado" data-seccion={id}>
    <h2 tabIndex={-1}>{titulo}</h2>
    {children}
  </section>
);
