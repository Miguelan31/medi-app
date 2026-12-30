import { useState } from 'preact/hooks';
import type { GraficaReto } from '../../../../data/explorar.ts';
import { Marca } from './Marca.tsx';
import { Objeto } from './Objeto.tsx';

type Marcar = Extract<GraficaReto['reto'], { forma: 'marcar' }>;

/** Se marcan todas las que apliquen y se comprueba. Cada una dice por qué. */
export function RetoMarcar({ reto: { opciones }, alTerminar }: { reto: Marcar; alTerminar: () => void }) {
  const [marcadas, setMarcadas] = useState<boolean[]>(opciones.map(() => false));
  const [listo, setListo] = useState(false);
  const aciertos = opciones.filter((o, i) => Boolean(o.correcta) === marcadas[i]).length;
  return (
    <>
      <ul class="reto-opciones">
        {opciones.map((o, i) => {
          const fallo = Boolean(o.correcta) === marcadas[i] ? '' : o.correcta ? 'Te faltó. ' : 'Esta sobra. ';
          return (
            <li key={o.nombre} data-correcta={(listo && o.correcta) || undefined}>
              <button type="button" aria-pressed={marcadas[i]} aria-disabled={listo || undefined}
                onClick={() => { if (!listo) setMarcadas(marcadas.map((m, j) => (j === i ? !m : m))); }}>
                {o.objeto && <Objeto nombre={o.objeto} />}
                <span>{o.nombre}{listo && <span class="solo-lector">{o.correcta ? ': corresponde' : ': no corresponde'}</span>}</span>
                {listo ? <Marca bien={Boolean(o.correcta)} /> : <span class="reto-casilla" aria-hidden="true" />}
              </button>
              {listo && <p>{fallo && <strong class="reto-fallo">{fallo}</strong>}{o.porque}</p>}
            </li>
          );
        })}
      </ul>
      {!listo && <button type="button" class="boton boton-principal" aria-disabled={!marcadas.includes(true) || undefined} onClick={() => { if (marcadas.includes(true)) { setListo(true); alTerminar(); } }}>Comprobar</button>}
      <div class="reto-respuesta" aria-live="polite">{listo && <p><strong data-bien={aciertos === opciones.length || undefined}>{aciertos === opciones.length ? 'Todas bien.' : `Acertaste ${aciertos} de ${opciones.length}.`}</strong></p>}</div>
    </>
  );
}
