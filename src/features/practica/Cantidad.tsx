import { useState } from 'preact/hooks';
import { CANTIDADES, type Eleccion } from '../../data/practica.ts';
import '../../ui/fichas.css';
import { Personalizar } from './Personalizar.tsx';

interface Props {
  cantidad: number;
  personal: boolean;
  disponibles: number;
  temas: number;
  alElegir: (eleccion: Pick<Eleccion, 'cantidad' | 'personal'>) => void;
}

export function Cantidad({ cantidad, personal, disponibles, temas, alElegir }: Props) {
  const [abierta, setAbierta] = useState(false);
  const limitada = CANTIDADES.some((c) => c > disponibles);
  return (
    <section class="cantidad" aria-labelledby="practica-cantidad">
      <h2 id="practica-cantidad">¿Cuántas preguntas?</h2>
      <div class="fichas" role="group" aria-labelledby="practica-cantidad">
        {CANTIDADES.map((c) => (
          <button key={c} type="button" class="ficha" disabled={c > disponibles} aria-pressed={!personal && c === cantidad && c <= disponibles}
            aria-describedby={c > disponibles ? 'practica-disponibles' : undefined}
            onClick={() => alElegir({ cantidad: c, personal: false })}>
            {c}
          </button>
        ))}
        <button type="button" class="ficha ficha-ancha" disabled={!disponibles} aria-pressed={personal && disponibles > 0} aria-haspopup="dialog"
          onClick={() => setAbierta(true)}>
          {personal && disponibles > 0 ? `Personalizado: ${cantidad}` : 'Personalizado'}
        </button>
      </div>
      {limitada && (
        <p id="practica-disponibles" class="secundario">
          {disponibles ? `Hay ${disponibles} ${disponibles === 1 ? 'disponible' : 'disponibles'}.` : 'Elige al menos un tema.'}
        </p>
      )}
      {abierta && (
        <Personalizar inicial={cantidad} disponibles={disponibles} temas={temas}
          alUsar={(n) => alElegir({ cantidad: n, personal: true })} alCerrar={() => setAbierta(false)} />
      )}
    </section>
  );
}
