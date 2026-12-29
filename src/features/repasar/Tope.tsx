import { useState } from 'preact/hooks';
import { TOPES } from '../../data/agenda.ts';
import { recordarTope } from '../../data/progreso.ts';
import '../../ui/fichas.css';

/** Cuántos repasos se muestran al día, como máximo. */
export function Tope({ tope, alCambiar }: { tope: number; alCambiar: () => void }) {
  const [fallo, setFallo] = useState(false);
  const elegir = (t: number): void => void recordarTope(t).then(() => { setFallo(false); alCambiar(); }, () => setFallo(true));
  return (
    <section class="repasar-tope" aria-labelledby="repasar-tope">
      <h2 id="repasar-tope">Repasos al día, como máximo</h2>
      <div class="fichas" role="group" aria-labelledby="repasar-tope">
        {TOPES.map((t) => <button key={t} type="button" class="ficha" aria-pressed={t === tope} onClick={() => elegir(t)}>{t}</button>)}
      </div>
      <p class="secundario">Lo que no quepa hoy pasa a los días siguientes.</p>
      {fallo && <p role="alert" class="repasar-error">No pudimos guardar el tope. Vuelve a intentarlo.</p>}
    </section>
  );
}
