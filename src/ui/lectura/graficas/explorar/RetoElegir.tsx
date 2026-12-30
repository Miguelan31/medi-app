import { useState } from 'preact/hooks';
import type { GraficaReto } from '../../../../data/explorar.ts';
import { Cuadro } from '../../Cuadro.tsx';
import { Marca } from './Marca.tsx';

type Elegir = Extract<GraficaReto['reto'], { forma: 'elegir' }>;

/** Un toque responde. Después cada cuadro dice su nombre. */
export function RetoElegir({ reto: { imagen, descripcion, opciones }, alTerminar }: { reto: Elegir; alTerminar: () => void }) {
  const [elegida, setElegida] = useState<number>();
  const listo = elegida !== undefined;
  const correcta = opciones.findIndex((o) => o.correcta);
  return (
    <>
      <div class="reto-cuadros" role="group" aria-label={descripcion}>
        {opciones.map((o, i) => (
          <button key={o.nombre} type="button" aria-disabled={listo || undefined} aria-pressed={i === elegida} data-correcta={(listo && o.correcta) || undefined}
            aria-label={listo ? `${i + 1}. ${o.nombre}` : `Dibujo ${i + 1}`}
            onClick={() => { if (!listo) { setElegida(i); alTerminar(); } }}>
            <Cuadro imagen={imagen} total={opciones.length} en={i} numero={i + 1}>{listo && (o.correcta || i === elegida) && <Marca bien={Boolean(o.correcta)} />}</Cuadro>
            {listo && <span>{o.nombre}</span>}
          </button>
        ))}
      </div>
      <div class="reto-respuesta" aria-live="polite">
        {listo && (
          <>
            <p><strong data-bien={elegida === correcta || undefined}>{elegida === correcta ? 'Correcto.' : `Es el ${correcta + 1}.`}</strong> {opciones[correcta]?.porque}</p>
            {elegida !== correcta && <p>{`El ${elegida + 1} es ${opciones[elegida]?.nombre.toLowerCase() ?? ''}. ${opciones[elegida]?.porque ?? ''}`}</p>}
          </>
        )}
      </div>
    </>
  );
}
