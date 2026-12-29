import { useState } from 'preact/hooks';
import './numero-preguntas.css';

interface Props {
  valor: number;
  disponibles: number;
  alCambiar: (n: number) => void;
  /** Se pulsó Intro. */
  alAceptar: () => void;
}

/** Tres formas de elegir cuántas: botones, deslizador o escribirlo. Siempre entre 1 y las disponibles. */
export function NumeroPreguntas({ valor, disponibles, alCambiar, alAceptar }: Props) {
  /** Lo que se está escribiendo: puede quedar vacío un momento. */
  const [texto, setTexto] = useState<string>();
  const poner = (n: number): void => {
    setTexto(undefined);
    alCambiar(Math.min(disponibles, Math.max(1, n)));
  };
  const escribir = (crudo: string): void => {
    const cifras = crudo.replace(/\D/g, '').slice(0, 4);
    poner(Number(cifras) || 1);
    // Se respeta lo escrito mientras valga; si se pasa del total, se ve ya corregido.
    if (Number(cifras) <= disponibles) setTexto(cifras);
  };
  return (
    <>
      <div class="numero">
        <button type="button" class="numero-boton" aria-label="Una menos" aria-disabled={valor <= 1} onClick={() => poner(valor - 1)}>−</button>
        <input class="numero-valor" type="text" inputMode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Número de preguntas"
          value={texto ?? String(valor)} onInput={(e) => escribir(e.currentTarget.value)} onBlur={() => setTexto(undefined)}
          onFocus={(e) => e.currentTarget.select()} onKeyDown={(e) => { if (e.key === 'Enter') alAceptar(); }} />
        <button type="button" class="numero-boton" aria-label="Una más" aria-disabled={valor >= disponibles} onClick={() => poner(valor + 1)}>+</button>
      </div>
      <input class="numero-deslizador" type="range" min={1} max={disponibles} value={valor} aria-label="Número de preguntas, deslizador"
        onInput={(e) => poner(Number(e.currentTarget.value))} />
    </>
  );
}
