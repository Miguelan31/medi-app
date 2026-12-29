import { useState } from 'preact/hooks';
import { CANTIDADES, type Eleccion } from '../../data/practica.ts';
import '../../ui/fichas.css';
import { Personalizar } from './Personalizar.tsx';

interface Props {
  cantidad: number;
  personal: boolean;
  disponibles: number;
  alElegir: (eleccion: Pick<Eleccion, 'cantidad' | 'personal'>) => void;
}

/** Cuántas preguntas. El botón de empezar repite el número elegido. */
export function Cantidad({ cantidad, personal, disponibles, alElegir }: Props) {
  const [abierta, setAbierta] = useState(false);
  return (
    <>
      <div class="fichas" role="group" aria-label="¿Cuántas preguntas?">
        {CANTIDADES.map((c) => (
          <button key={c} type="button" class="ficha" disabled={c > disponibles} aria-pressed={!personal && c === cantidad && c <= disponibles}
            onClick={() => alElegir({ cantidad: c, personal: false })}>
            {c}
          </button>
        ))}
        <button type="button" class="ficha ficha-ancha" disabled={!disponibles} aria-pressed={personal && disponibles > 0} aria-haspopup="dialog"
          onClick={() => setAbierta(true)}>
          Personalizado
        </button>
      </div>
      {abierta && (
        <Personalizar inicial={cantidad} disponibles={disponibles}
          alUsar={(n) => alElegir({ cantidad: n, personal: true })} alCerrar={() => setAbierta(false)} />
      )}
    </>
  );
}
