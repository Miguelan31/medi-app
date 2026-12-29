import { useEffect, useState } from 'preact/hooks';
import { APARIENCIAS, leerRapida, type Apariencia as Opcion } from '../../data/apariencia.ts';
import { aplicarApariencia, elegirApariencia } from '../../ui/tema.ts';

/** Modo claro, oscuro o el del celular. */
export function Apariencia() {
  const [elegida, setElegida] = useState(leerRapida);
  const [fallo, setFallo] = useState(false);
  useEffect(() => void aplicarApariencia().then(setElegida), []);
  const cambiar = (nueva: Opcion): void => {
    setElegida(nueva);
    elegirApariencia(nueva).then(() => setFallo(false), () => setFallo(true));
  };
  return (
    <section class="panel progreso-tarjeta">
      <fieldset class="apariencia">
        <legend>Apariencia</legend>
        <p class="secundario">Automático sigue el modo de tu dispositivo.</p>
        <div class="apariencia-opciones">
          {APARIENCIAS.map(({ id, nombre }) => (
            <label key={id}>
              <input type="radio" name="apariencia" value={id} checked={elegida === id} onChange={() => cambiar(id)} />
              <span>{nombre}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {fallo && <p role="alert" class="copia-error">El cambio se ve ahora, pero no pudimos guardarlo en este dispositivo.</p>}
    </section>
  );
}
