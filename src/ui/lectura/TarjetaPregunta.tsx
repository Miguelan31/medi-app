import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import type { Fuente, Pregunta } from '../../data/leccion.ts';
import { Boton } from '../Boton.tsx';
import { Desplegable } from '../Desplegable.tsx';
import { BarraAccion } from '../BarraAccion.tsx';
import { MAXIMO_A_LA_VISTA } from './FuentesPlegables.tsx';
import { ListaFuentes } from './ListaFuentes.tsx';
import './preguntas.css';

interface Props {
  pregunta: Pregunta;
  posicion: string;
  fuentes: Fuente[];
  revelada: boolean;
  alRevelar: () => void;
  alValorar: (recordada: boolean) => void;
  aviso?: ComponentChildren;
}

const TIPOS = { comprension: 'Comprensión', aplicacion: 'Aplicación' };

/** Primero se intenta responder; solo después aparecen la respuesta y la valoración. */
export function TarjetaPregunta({ pregunta, posicion, fuentes, revelada, alRevelar, alValorar, aviso }: Props) {
  const enunciado = useRef<HTMLHeadingElement>(null);
  const respuesta = useRef<HTMLHeadingElement>(null);
  const primera = useRef(true);
  // El foco sigue al contenido nuevo, salvo al abrir la pantalla, que empieza en su título.
  useLayoutEffect(() => {
    if (!primera.current) (revelada ? respuesta : enunciado).current?.focus();
    primera.current = false;
  }, [pregunta.id, revelada]);

  return (
    <div class="panel-solido tarjeta">
      <p class="secundario">{posicion} · {TIPOS[pregunta.tipo]}</p>
      <h2 ref={enunciado} tabIndex={-1}>{pregunta.pregunta}</h2>
      {revelada ? (
        <div class="tarjeta-respuesta entra">
          <h3 ref={respuesta} tabIndex={-1}>Respuesta</h3>
          <p class="tarjeta-clave">{pregunta.respuesta}</p>
          <p>{pregunta.explicacion}</p>
          <Desplegable clase="tarjeta-fuentes" titulo={pregunta.fuentes.length > MAXIMO_A_LA_VISTA ? `Fuentes · ${pregunta.fuentes.length}` : 'Fuentes'}>
            <ListaFuentes fuentes={fuentes} ids={pregunta.fuentes} />
          </Desplegable>
        </div>
      ) : (
        <p class="secundario">Respóndela de memoria antes de ver la respuesta.</p>
      )}
      {aviso}
      {revelada ? (
        <BarraAccion>
          <Boton variante="secundario" onClick={() => alValorar(false)}>No la recordé</Boton>
          <Boton variante="secundario" onClick={() => alValorar(true)}>La recordé</Boton>
        </BarraAccion>
      ) : <BarraAccion><Boton onClick={alRevelar}>Ver respuesta</Boton></BarraAccion>}
    </div>
  );
}
