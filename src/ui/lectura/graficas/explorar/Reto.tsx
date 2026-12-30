import { useState } from 'preact/hooks';
import type { GraficaReto } from '../../../../data/explorar.ts';
import { Texto } from '../../Texto.tsx';
import type { PropsExplorar } from './MarcoExplorar.tsx';
import { RetoClasificar } from './RetoClasificar.tsx';
import { RetoElegir } from './RetoElegir.tsx';
import { RetoMarcar } from './RetoMarcar.tsx';

/** En papel, la pregunta con sus respuestas: ahí no se puede tocar. */
const Solucion = ({ reto }: { reto: GraficaReto['reto'] }) => (
  <ul class="reto-solucion">
    {reto.forma === 'clasificar'
      ? reto.cartas.map((c) => <li key={c.nombre}><strong>{c.nombre}: {reto.grupos[c.grupo].toLowerCase()}.</strong> {c.porque}</li>)
      : reto.opciones.map((o) => <li key={o.nombre}><strong>{o.nombre}: {o.correcta ? 'sí' : 'no'}.</strong> {o.porque}</li>)}
  </ul>
);

/** Cierra un tema. La respuesta y lo que deja solo salen después de intentarlo. */
export function Reto({ grafica, fuentes, alCitar }: PropsExplorar<GraficaReto>) {
  const { reto, titulo, leer, practica, practicaRespaldo } = grafica;
  const [hecho, setHecho] = useState(false);
  // Al repetir se dibuja de nuevo, sin lo que ya se respondió.
  const [vuelta, setVuelta] = useState(0);
  const pieza = () => {
    switch (reto.forma) {
      case 'elegir': return <RetoElegir key={vuelta} reto={reto} alTerminar={() => setHecho(true)} />;
      case 'clasificar': return <RetoClasificar key={vuelta} reto={reto} alTerminar={() => setHecho(true)} />;
      case 'marcar': return <RetoMarcar key={vuelta} reto={reto} alTerminar={() => setHecho(true)} />;
    }
  };
  return (
    <figure class="figura reto panel-solido">
      <figcaption><small>Reto</small>{titulo}</figcaption>
      <p class="reto-leer">{leer}</p>
      <div class="explorar">{pieza()}</div>
      <Solucion reto={reto} />
      {hecho && (
        <>
          <p class="figura-practica">
            <strong>En la práctica</strong>
            <span><Texto texto={[practica, { citas: [...new Set([...practicaRespaldo, ...(reto.forma === 'clasificar' ? reto.cartas : reto.opciones).flatMap((o) => o.respaldo)].map((r) => r.fuente))] }]} fuentes={fuentes} alCitar={alCitar} /></span>
          </p>
          <button type="button" class="boton boton-secundario reto-repetir" onClick={() => { setHecho(false); setVuelta(vuelta + 1); }}>Repetir</button>
        </>
      )}
    </figure>
  );
}
