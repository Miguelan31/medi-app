import type { ComponentChildren } from 'preact';
import type { Bloque, Fragmento } from '../../data/leccion.ts';
import { conDosPuntos, conPunto, plano } from '../../data/trozos.ts';
import './filas.css';

type Escribir = (t: Fragmento[]) => ComponentChildren;

/** Lista cuyos números son los del dibujo que va justo antes. */
export const Numeradas = ({ numeros, etiqueta, children }: { numeros: (number | null)[]; etiqueta?: string | undefined; children: ComponentChildren[] }) => (
  <ol class="numeradas" aria-label={etiqueta}>
    {children.map((c, i) => <li key={i}>{numeros[i] ? <span class="fila-numero">{numeros[i]}</span> : <span />}<div>{c}</div></li>)}
  </ol>
);

const Rotulo = ({ de }: { de: Fragmento[] | undefined }) => (de && plano(de) ? <small>{conDosPuntos(plano(de))} </small> : null);

/** Una tabla como filas que se leen: el nombre con su primer dato y, debajo, los demás con su encabezado. */
export function Tabla({ tabla: { cabecera, filas, numeros, compara, enFila }, escribir }: { tabla: Extract<Bloque, { tipo: 'tabla' }>; escribir: Escribir }) {
  const etiqueta = plano(cabecera[0] ?? []) || undefined;
  const contenido = filas.map(([nombre = [], primero = [], ...resto]) => (
    <>
      <p>{enFila && <Rotulo de={cabecera[0]} />}<strong>{escribir(conPunto(nombre))}</strong> {(!numeros || compara) && <Rotulo de={cabecera[1]} />}{escribir(conPunto(primero))}</p>
      {resto.map((dato, i) => <p key={i}><Rotulo de={cabecera[i + 2]} />{escribir(conPunto(dato))}</p>)}
    </>
  ));
  if (numeros) return <Numeradas numeros={numeros} etiqueta={etiqueta}>{contenido}</Numeradas>;
  return <ul class="filas" aria-label={etiqueta}>{contenido.map((c, i) => <li key={i}>{c}</li>)}</ul>;
}
