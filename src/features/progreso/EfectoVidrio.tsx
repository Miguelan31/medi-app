import { useEffect, useState } from 'preact/hooks';
import { aplicarVidrio, guardarVidrio } from '../../data/vidrio.ts';

/** Interruptor para equipos lentos: sin vidrio, los menús se ven sólidos. */
export function EfectoVidrio() {
  const [activo, setActivo] = useState(true);
  const [fallo, setFallo] = useState(false);
  useEffect(() => void aplicarVidrio().then(setActivo), []);
  const cambiar = (nuevo: boolean): void => {
    setActivo(nuevo);
    guardarVidrio(nuevo).then(() => setFallo(false), () => setFallo(true));
  };
  return (
    <section class="panel progreso-tarjeta">
      <label class="interruptor">
        <span>
          <strong>Efecto vidrio</strong>
          <span class="secundario">Desactívalo si la app se siente lenta en este equipo.</span>
        </span>
        <input type="checkbox" role="switch" checked={activo} onChange={(e) => cambiar(e.currentTarget.checked)} />
      </label>
      {fallo && <p role="alert" class="copia-error">El cambio se ve ahora, pero no pudimos guardarlo en este dispositivo.</p>}
    </section>
  );
}
