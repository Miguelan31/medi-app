import { useState } from 'preact/hooks';
import { TOPES } from '../../data/agenda.ts';
import { recordarTope, useEstudio } from '../../data/progreso.ts';
import '../../ui/fichas.css';

/** Cuántos repasos se muestran al día, como máximo. */
export function Tope() {
  const guardado = useEstudio()?.repasos.tope;
  const [elegido, setElegido] = useState<number>();
  const [fallo, setFallo] = useState(false);
  const elegir = (t: number): void => void recordarTope(t).then(() => { setFallo(false); setElegido(t); }, () => setFallo(true));
  return (
    <div class="ajuste">
      <h3 id="ajuste-tope">Repasos al día, como máximo</h3>
      <p class="secundario">Lo que no quepa hoy pasa a los días siguientes.</p>
      <div class="fichas" role="group" aria-labelledby="ajuste-tope">
        {TOPES.map((t) => <button key={t} type="button" class="ficha" aria-pressed={t === (elegido ?? guardado)} onClick={() => elegir(t)}>{t}</button>)}
      </div>
      {fallo && <p role="alert" class="ajuste-error">No pudimos guardar el tope. Vuelve a intentarlo.</p>}
    </div>
  );
}
