import type { ComponentChildren } from 'preact';
import type { Bloque, Fragmento } from '../../data/leccion.ts';
import { plano } from '../../data/trozos.ts';
import { Cuadro } from './Cuadro.tsx';
import './filas.css';

type Escribir = (t: Fragmento[]) => ComponentChildren;

/** Lista cuyos números son los del dibujo que va justo antes. */
export const Numeradas = ({ numeros, etiqueta, children }: { numeros: (number | null)[]; etiqueta?: string | undefined; children: ComponentChildren[] }) => (
  <ol class="numeradas" aria-label={etiqueta}>
    {children.map((c, i) => <li key={i}>{numeros[i] ? <span class="fila-numero">{numeros[i]}</span> : <span />}<div>{c}</div></li>)}
  </ol>
);

/** Un nombre corto con número, como "12" o "3 a 8", se lee en grande. Uno largo se partiría. */
const NUMERO = /^\d.{0,4}$/;
/** Un dato que es solo un número se lee en grande. */
const CIFRA = /^\d[\d,.]*\s?%?$/;

const vacio = (dato: Fragmento[]): boolean => /^—?$/.test(plano(dato));

/** Letras que se leen bien en media tarjeta de un celular. */
const CORTO = 100;
/** Con nombres más largos, el dato va debajo y no al lado. */
const NOMBRE_CORTO = 15;

/**
 * Una tabla como tarjeta, en uno de tres formatos:
 * - enfrentada (`{frente}` o `{contraste}`): dos columnas con su color, y el encabezado una sola vez, arriba;
 * - lista: un dato por fila, con el nombre en grande a la izquierda;
 * - ficha: el nombre en grande y debajo cada dato con el encabezado de su columna.
 */
export function Tabla({ tabla: { cabecera, filas, numeros, modo, claves = [], dibujo }, escribir }: { tabla: Extract<Bloque, { tipo: 'tabla' }>; escribir: Escribir }) {
  const [nombres = [], ...columnas] = cabecera;
  const caben = filas.every(([, ...datos]) => datos.every((d) => plano(d).length <= CORTO));
  const formato = modo && columnas.length === 2 && caben ? 'enfrentada' : columnas.length === 1 ? 'lista' : 'ficha';
  const alLado = formato === 'lista' && filas.every(([n = []]) => plano(n).length <= NOMBRE_CORTO);
  return (
    <div class="tabla" data-formato={formato} data-modo={modo} data-al-lado={alLado || undefined}>
      {formato === 'enfrentada' && (
        <div class="tabla-columnas" aria-hidden="true">
          {columnas.map((c, i) => <p key={i}>{dibujo && <Cuadro imagen={dibujo} total={2} en={i} />}<strong>{plano(c)}</strong></p>)}
        </div>
      )}
      {formato !== 'enfrentada' && plano(nombres) && (
        <p class="tabla-cabecera" aria-hidden="true"><span>{plano(nombres)}</span>{formato === 'lista' && <span>{plano(columnas[0] ?? [])}</span>}</p>
      )}
      <ul class="filas" aria-label={plano(nombres) || undefined}>
        {filas.map(([nombre = [], ...datos], i) => (
          <li key={i} data-clave={claves.includes(i) || undefined} data-numero={NUMERO.test(plano(nombre)) || undefined}>
            <p class="fila-nombre">
              {numeros?.[i] && <span class="fila-numero">{numeros[i]}</span>}
              <span><strong>{escribir(nombre)}</strong>{claves.includes(i) && <span class="fila-clave"> · lo que decide</span>}</span>
            </p>
            <dl class="fila-datos">
              {datos.map((dato, j) => (
                <div key={j} data-columna={j + 1}>
                  <dt class={formato === 'ficha' ? undefined : 'solo-lector'}>{plano(columnas[j] ?? [])}</dt>
                  <dd data-cifra={CIFRA.test(plano(dato)) || undefined}>{vacio(dato) ? <span class="secundario" aria-label="Sin dato en la lección">—</span> : escribir(dato)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
