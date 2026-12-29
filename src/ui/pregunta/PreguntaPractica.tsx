import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { TIPOS_PRACTICA, type Banco, type PreguntaPractica } from '../../data/practica.ts';
import { BarraAccion } from '../BarraAccion.tsx';
import { Boton } from '../Boton.tsx';
import { PreguntaDiferida } from '../lectura/graficas/FiguraDiferida.tsx';
import { Correccion, Respuestas } from './Correccion.tsx';
import './pregunta.css';

interface Props {
  pregunta: PreguntaPractica;
  banco: Banco;
  /** Título de su lección. */
  tema: string;
  /** Ids de las opciones, en el orden de esta práctica. */
  orden: string[];
  /** La que ya se comprobó. */
  elegida: string | undefined;
  /** Texto del botón después de corregir. */
  seguir: string;
  /** Apartado de la lección que la explica. */
  enlace: string;
  alComprobar: (opcion: string) => void;
  alSeguir: () => void;
  enfocar: boolean;
  aviso: ComponentChildren;
}

/** Se elige una opción y se comprueba; la corrección aparece en el mismo sitio. */
export function PreguntaDePractica({ pregunta, banco, tema, orden, elegida, seguir, enlace, alComprobar, alSeguir, enfocar, aviso }: Props) {
  const enunciado = useRef<HTMLHeadingElement>(null);
  const [marcada, setMarcada] = useState<string>();
  const [falta, setFalta] = useState(false);
  useLayoutEffect(() => {
    if (!enfocar) return;
    enunciado.current?.focus({ preventScroll: true });
    scrollTo(0, 0);
  }, []);
  const opciones = orden.flatMap((id) => pregunta.opciones.find((o) => o.id === id) ?? []);
  const grafica = pregunta.grafica && banco.graficas[pregunta.grafica.id];
  const comprobar = (): void => (marcada ? alComprobar(marcada) : setFalta(true));

  return (
    <>
      <div class="panel-solido sesion-tarjeta">
        <p class="secundario">{TIPOS_PRACTICA[pregunta.tipo]} · {tema}</p>
        <h2 ref={enunciado} id="enunciado" tabIndex={-1}>{pregunta.enunciado}</h2>
        {grafica && pregunta.grafica && <PreguntaDiferida grafica={grafica} vista={pregunta.grafica} />}
        {elegida ? <Respuestas opciones={opciones} elegida={elegida} /> : (
          <div class="opciones" role="radiogroup" aria-labelledby="enunciado">
            {opciones.map((o) => (
              <label key={o.id} class="opcion">
                <input type="radio" name="opcion" checked={marcada === o.id} onChange={() => { setMarcada(o.id); setFalta(false); }} />
                <span class="opcion-marca" aria-hidden="true" />
                <span>{o.texto}</span>
              </label>
            ))}
          </div>
        )}
        {!elegida && falta && <p role="alert" class="practica-error">Elige una respuesta antes de comprobar.</p>}
      </div>
      {elegida && <Correccion pregunta={pregunta} fuentes={banco.fuentes} elegida={elegida} enlace={enlace} enfocar={enfocar} />}
      {aviso}
      <BarraAccion>
        {elegida
          ? <Boton key="seguir" onClick={alSeguir}>{seguir}</Boton>
          : <Boton key="comprobar" onClick={comprobar}>Comprobar</Boton>}
      </BarraAccion>
    </>
  );
}
