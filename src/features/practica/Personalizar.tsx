import { useState } from 'preact/hooks';
import { Boton } from '../../ui/Boton.tsx';
import { Dialogo } from '../../ui/Dialogo.tsx';

interface Props {
  inicial: number;
  disponibles: number;
  temas: number;
  alUsar: (cantidad: number) => void;
  alCerrar: () => void;
}

/** Hoja con tres formas de elegir el número: botones, deslizador o escribirlo. Siempre entre 1 y las disponibles. */
export function Personalizar({ inicial, disponibles, temas, alUsar, alCerrar }: Props) {
  const [n, setN] = useState(inicial);
  /** Lo que se está escribiendo: puede quedar vacío un momento. */
  const [texto, setTexto] = useState<string>();
  const poner = (valor: number): void => {
    setTexto(undefined);
    setN(Math.min(disponibles, Math.max(1, valor)));
  };
  const escribir = (crudo: string): void => {
    const cifras = crudo.replace(/\D/g, '').slice(0, 4);
    poner(Number(cifras) || 1);
    // Se respeta lo escrito mientras valga; si se pasa del total, se ve ya corregido.
    if (Number(cifras) <= disponibles) setTexto(cifras);
  };
  return (
    <Dialogo titulo="¿Cuántas preguntas?" variante="hoja" onCerrar={alCerrar}>
      {(cerrar) => {
        const usar = (): void => { alUsar(n); cerrar(); };
        return (
          <>
            <p class="secundario">
              {disponibles === 1 ? 'Hay 1 disponible' : `Hay ${disponibles} disponibles`} {temas === 1 ? 'en el tema elegido' : `en los ${temas} temas elegidos`}.
            </p>
            <div class="numero">
              <button type="button" class="numero-boton" aria-label="Una menos" aria-disabled={n <= 1} onClick={() => poner(n - 1)}>−</button>
              <input class="numero-valor" type="text" inputMode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Número de preguntas"
                value={texto ?? String(n)} onInput={(e) => escribir(e.currentTarget.value)} onBlur={() => setTexto(undefined)}
                onFocus={(e) => e.currentTarget.select()} onKeyDown={(e) => { if (e.key === 'Enter') usar(); }} />
              <button type="button" class="numero-boton" aria-label="Una más" aria-disabled={n >= disponibles} onClick={() => poner(n + 1)}>+</button>
            </div>
            <input class="numero-deslizador" type="range" min={1} max={disponibles} value={n} aria-label="Número de preguntas, deslizador"
              onInput={(e) => poner(Number(e.currentTarget.value))} />
            <Boton onClick={usar}>{n === 1 ? 'Usar 1 pregunta' : `Usar ${n} preguntas`}</Boton>
            <Boton variante="texto" onClick={cerrar}>Cancelar</Boton>
          </>
        );
      }}
    </Dialogo>
  );
}
