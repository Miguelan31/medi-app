import { useLayoutEffect, useRef } from 'preact/hooks';
import type { Fuente } from '../../data/leccion.ts';
import type { Opcion, PreguntaPractica } from '../../data/practica.ts';
import { enlaces } from '../../ui/enlaces.ts';
import { Icono } from '../../ui/Icono.tsx';
import { FuentesPlegables, MAXIMO_A_LA_VISTA } from '../../ui/lectura/FuentesPlegables.tsx';

const Respuesta = ({ opcion, rotulo }: { opcion: Opcion; rotulo: string }) => (
  <div class={opcion.correcta ? 'respuesta respuesta-bien' : 'respuesta respuesta-mal'}>
    <span class="respuesta-icono"><Icono nombre={opcion.correcta ? 'bien' : 'mal'} /></span>
    <p><span class="respuesta-rotulo">{rotulo}</span>{opcion.texto}</p>
  </div>
);

/** Lo que se eligió y, si no era, la correcta. Icono y texto dicen lo mismo que el color. */
export const Respuestas = ({ opciones, elegida }: { opciones: Opcion[]; elegida: string }) => (
  <div class="opciones">
    {opciones.filter((o) => o.id === elegida).map((o) => <Respuesta key={o.id} opcion={o} rotulo={o.correcta ? 'Tu respuesta es correcta' : 'Tu respuesta'} />)}
    {opciones.filter((o) => o.correcta && o.id !== elegida).map((o) => <Respuesta key={o.id} opcion={o} rotulo="Respuesta correcta" />)}
  </div>
);

interface Props {
  pregunta: PreguntaPractica;
  fuentes: Fuente[];
  elegida: string;
  enfocar: boolean;
}

export function Correccion({ pregunta, fuentes, elegida, enfocar }: Props) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (!enfocar) return;
    titulo.current?.focus({ preventScroll: true });
    document.querySelector('.opciones')?.scrollIntoView({ block: 'nearest' });
  }, []);
  const correcta = pregunta.opciones.find((o) => o.correcta);
  const mia = pregunta.opciones.find((o) => o.id === elegida);
  const suyas = fuentes.filter((f) => pregunta.fuentes.includes(f.id));
  const lista = (
    <ul>
      {suyas.map((f) => (
        <li key={f.id}>
          <a href={f.enlace} target="_blank" rel="noopener noreferrer">
            {f.organizacion}, {f.anio}<span class="solo-lector"> (se abre en otra pestaña)</span>
          </a>
        </li>
      ))}
    </ul>
  );
  return (
    <section class="panel-solido sesion-tarjeta correccion" aria-labelledby="veredicto">
      <h2 ref={titulo} id="veredicto" tabIndex={-1}>{mia?.correcta ? 'Correcto' : 'No era esa'}</h2>
      <div>
        <h3>Por qué es {mia?.correcta ? 'correcta' : `«${correcta?.texto ?? ''}»`}</h3>
        <p>{correcta?.porque}</p>
      </div>
      {mia && !mia.correcta && (
        <div>
          <h3>Por qué no es «{mia.texto}»</h3>
          <p>{mia.porque}</p>
        </div>
      )}
      <div class="correccion-fuentes">
        {suyas.length > MAXIMO_A_LA_VISTA
          ? <FuentesPlegables cantidad={suyas.length} titulo="h3">{lista}</FuentesPlegables>
          : <><h3>{suyas.length === 1 ? 'Fuente' : 'Fuentes'}</h3>{lista}</>}
      </div>
      <a class="correccion-leccion" href={enlaces.parte(pregunta.tema, pregunta.seccion)}>Ver esta parte en la lección</a>
    </section>
  );
}
