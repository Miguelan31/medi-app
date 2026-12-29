import type { ComponentChildren, RefObject } from 'preact';
import { useRef } from 'preact/hooks';
import { useAlto, useTinte } from '../flotante.ts';
import { Icono } from '../Icono.tsx';
import './lectura.css';

interface Props {
  volver: { href: string; texto: string };
  /** Barra de arriba: dónde se está y lo que se pueda hacer desde ahí. */
  arriba?: ComponentChildren;
  /** Tramos de avance, bajo la barra. */
  tramos?: ComponentChildren;
  /** Lista de partes, a la izquierda en computador. */
  indice: ComponentChildren;
  children: ComponentChildren;
  /** Barra de abajo, que ocupa el sitio del menú. Sin ella, el menú sigue a la vista. */
  pie?: ComponentChildren;
  texto?: RefObject<HTMLElement | null>;
}

/** Barra fija de abajo. Sobre ella, el texto se desvanece. */
function PieLectura({ children }: { children: ComponentChildren }) {
  const pie = useRef<HTMLDivElement>(null);
  useAlto(pie, '--alto-flotante');
  return <div ref={pie} class="lectura-pie" data-flota="abajo"><div>{children}</div></div>;
}

/** Distribución de las pantallas de una lección. No conoce los datos ni cómo se guardan. */
export function PlantillaLectura({ volver, arriba, tramos, indice, children, pie, texto }: Props) {
  const barra = useRef<HTMLDivElement>(null);
  useAlto(barra, '--alto-arriba');
  useTinte('solido');
  return (
    <div class="lectura-pagina">
      <div ref={barra} class="lectura-barra" data-flota="arriba">
        <div>
          <div class="lectura-fila"><a href={volver.href}><Icono nombre="atras" />{volver.texto}</a>{arriba}</div>
          {tramos}
        </div>
      </div>
      <div class="lectura-indice">{indice}</div>
      <article ref={texto ?? null} class="hoja">{children}</article>
      {pie && <PieLectura>{pie}</PieLectura>}
    </div>
  );
}
