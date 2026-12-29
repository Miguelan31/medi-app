import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { buscarLeccion } from '../../data/contenido.ts';
import { TIPOS_PRACTICA, type Banco, type PreguntaPractica } from '../../data/practica.ts';
import { BarraAccion } from '../../ui/BarraAccion.tsx';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { PreguntaDiferida } from '../../ui/lectura/graficas/FiguraDiferida.tsx';
import { Correccion, Respuestas } from './Correccion.tsx';

interface Props {
  pregunta: PreguntaPractica;
  banco: Banco;
  /** Ids de las opciones, en el orden de esta práctica. */
  orden: string[];
  /** La que ya se comprobó. */
  elegida: string | undefined;
  numero: number;
  total: number;
  alComprobar: (opcion: string) => void;
  alSeguir: () => void;
  enfocar: boolean;
  aviso: ComponentChildren;
}

const Avance = ({ numero, total }: { numero: number; total: number }) => (
  <div class="sesion-avance">
    <div class="sesion-cabecera">
      <p>Pregunta {numero} de {total}</p>
      <a href={enlaces.practica}>Salir</a>
    </div>
    <span class="sesion-barra" aria-hidden="true"><span style={{ transform: `scaleX(${numero / total})` }} /></span>
  </div>
);

/** Se elige una opción y se comprueba; la corrección aparece en el mismo sitio. */
export function Pregunta({ pregunta, banco, orden, elegida, numero, total, alComprobar, alSeguir, enfocar, aviso }: Props) {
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
      <Avance numero={numero} total={total} />
      <div class="panel-solido sesion-tarjeta">
        <p class="secundario">{TIPOS_PRACTICA[pregunta.tipo]} · {buscarLeccion(pregunta.tema)?.titulo}</p>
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
      {elegida && <Correccion pregunta={pregunta} fuentes={banco.fuentes} elegida={elegida} enfocar={enfocar} />}
      {aviso}
      <BarraAccion>
        {elegida
          ? <Boton key="seguir" onClick={alSeguir}>{numero === total ? 'Ver el resultado' : 'Siguiente pregunta'}</Boton>
          : <Boton key="comprobar" onClick={comprobar}>Comprobar</Boton>}
      </BarraAccion>
    </>
  );
}
