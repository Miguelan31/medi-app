import type { ComponentChildren } from 'preact';
import type { Bloque, Fragmento } from '../../data/leccion.ts';
import { plano } from '../../data/trozos.ts';
import './filas.css';

type Escribir = (t: Fragmento[]) => ComponentChildren;

/** Lista cuyos números son los del dibujo que va justo antes. */
export const Numeradas = ({ numeros, etiqueta, children }: { numeros: (number | null)[]; etiqueta?: string | undefined; children: ComponentChildren[] }) => (
  <ol class="numeradas" aria-label={etiqueta}>
    {children.map((c, i) => <li key={i}>{numeros[i] ? <span class="fila-numero">{numeros[i]}</span> : <span />}<div>{c}</div></li>)}
  </ol>
);

const vacio = (dato: Fragmento[]): boolean => /^—?$/.test(plano(dato));

/** Letras que caben bien en media tarjeta de un celular. */
const CORTO = 80;

/**
 * Una tabla como tarjeta. Cada fila lleva su nombre arriba y sus datos debajo, cada uno con el encabezado de su columna.
 * Con dos datos cortos quedan enfrentados, para comparar sin buscar; los largos van a todo el ancho.
 */
export function Tabla({ tabla: { cabecera, filas, numeros, enFila }, escribir }: { tabla: Extract<Bloque, { tipo: 'tabla' }>; escribir: Escribir }) {
  const [nombres = [], ...columnas] = cabecera;
  const unica = columnas.length === 1;
  const enfrentados = columnas.length === 2 && filas.every(([, ...datos]) => datos.every((d) => plano(d).length <= CORTO));
  return (
    <div class="tabla">
      {/* Con un solo dato por fila, el encabezado se dice una vez, arriba. */}
      {unica && !enFila && plano(nombres) && <p class="tabla-cabecera" aria-hidden="true"><span>{plano(nombres)}</span><span>{plano(columnas[0] ?? [])}</span></p>}
      <ul class="filas" aria-label={plano(nombres) || undefined}>
        {filas.map(([nombre = [], ...datos], i) => (
          <li key={i}>
            <p class="fila-nombre">
              {numeros?.[i] && <span class="fila-numero">{numeros[i]}</span>}
              <span>{enFila && <small>{plano(nombres)} </small>}<strong>{escribir(nombre)}</strong></span>
            </p>
            <dl class="fila-datos" data-pares={enfrentados || undefined}>
              {datos.map((dato, j) => (
                <div key={j} data-columna={j + 1}>
                  <dt class={unica ? 'solo-lector' : undefined}>{plano(columnas[j] ?? [])}</dt>
                  <dd>{vacio(dato) ? <span class="secundario" aria-label="Sin dato en la lección">—</span> : escribir(dato)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
