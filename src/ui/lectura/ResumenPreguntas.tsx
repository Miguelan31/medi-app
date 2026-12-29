import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import type { Pregunta } from '../../data/leccion.ts';
import './preguntas.css';

interface Props {
  portada: ComponentChildren;
  avance: ComponentChildren;
  total: number;
  pendientes: Pregunta[];
  acciones: ComponentChildren;
  /** Apartado de la lección que explica una pregunta. */
  enlace: (pregunta: Pregunta) => string | undefined;
  /** Título de la lección que sigue, si hay otra publicada. */
  siguiente?: string | undefined;
}

export function ResumenPreguntas({ portada, avance, total, pendientes, acciones, enlace, siguiente }: Props) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => titulo.current?.focus(), []);
  return (
    <div class="panel-solido tarjeta entra">
      <div class="resumen-inicio">
        <div class="resumen-portada">{portada}</div>
        <div>
          <h2 ref={titulo} tabIndex={-1}>Recordaste {total - pendientes.length} de {total}</h2>
          {avance}
        </div>
      </div>
      {/* Antes de la lista: así se ve sin desplazar, haya las pendientes que haya. */}
      {siguiente && <p class="secundario">Siguiente lección: {siguiente}</p>}
      <div class="acciones">{acciones}</div>
      {pendientes.length > 0 && (
        <div class="resumen-pendientes">
          <h3>Para repasar</h3>
          <ul class="lista">{pendientes.map((p) => (
            <li key={p.id}>{p.pregunta}{enlace(p) && <a class="tarjeta-leccion" href={enlace(p) ?? ''}>Ver esta parte en la lección</a>}</li>
          ))}</ul>
        </div>
      )}
    </div>
  );
}
