import { useState } from 'preact/hooks';
import type { GraficaReto } from '../../../../data/explorar.ts';
import { Marca } from './Marca.tsx';
import { Objeto } from './Objeto.tsx';

type Clasificar = Extract<GraficaReto['reto'], { forma: 'clasificar' }>;

/** Solo la inicial: "Viene de Müller" conserva el nombre propio. */
const minuscula = (t: string): string => t.charAt(0).toLowerCase() + t.slice(1);

/** Una carta a la vez. Al final queda armada la tabla. */
export function RetoClasificar({ reto: { grupos, cartas }, alTerminar }: { reto: Clasificar; alTerminar: () => void }) {
  const [respuestas, setRespuestas] = useState<(0 | 1)[]>([]);
  const carta = cartas[respuestas.length];
  const ultima = cartas[respuestas.length - 1];
  const bien = ultima?.grupo === respuestas.at(-1);
  const aciertos = respuestas.filter((r, i) => r === cartas[i]?.grupo).length;
  const responder = (grupo: 0 | 1): void => {
    setRespuestas([...respuestas, grupo]);
    if (respuestas.length + 1 === cartas.length) alTerminar();
  };
  return (
    <>
      {carta && (
        <div class="reto-carta">
          <div>{carta.objeto && <Objeto key={carta.objeto} nombre={carta.objeto} />}<p>{carta.nombre}</p></div>
          <div class="reto-grupos" role="group" aria-label={carta.nombre}>
            {grupos.map((g, i) => <button key={g} type="button" data-grupo={i + 1} onClick={() => responder(i as 0 | 1)}>{g}</button>)}
          </div>
        </div>
      )}
      <div class="reto-respuesta" aria-live="polite">
        {ultima
          ? <p><Marca bien={bien} /><strong data-bien={bien || undefined}>{`${ultima.nombre}: ${minuscula(grupos[ultima.grupo])}.`}</strong> {ultima.porque}</p>
          : <p class="secundario">{`${cartas.length} cartas. Tu tabla se va llenando abajo.`}</p>}
        {!carta && <p><strong>{`Acertaste ${aciertos} de ${cartas.length}.`}</strong> Esta es tu tabla:</p>}
      </div>
      <div class="reto-tabla">
        {grupos.map((g, i) => (
          <section key={g} data-grupo={i + 1}>
            <h4>{g}</h4>
            <ul>{cartas.slice(0, respuestas.length).filter((c) => c.grupo === i).map((c) => <li key={c.nombre}>{c.objeto && <Objeto nombre={c.objeto} />}{c.nombre}</li>)}</ul>
          </section>
        ))}
      </div>
    </>
  );
}
