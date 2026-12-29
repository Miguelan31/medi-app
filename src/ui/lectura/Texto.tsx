import type { ComponentChildren } from 'preact';
import { buscarLeccion } from '../../data/contenido.ts';
import type { Fragmento, Fuente } from '../../data/leccion.ts';
import { enlaces } from '../enlaces.ts';

export type AlCitar = (ids: string[]) => void;
interface Props {
  texto: Fragmento[];
  fuentes: Fuente[];
  alCitar: AlCitar;
}

const esCita = (f: Fragmento | undefined): f is { citas: string[] } => typeof f === 'object' && 'citas' in f;
/** Signos que cierran la frase justo después de una cita: van con ella. */
const CIERRE = /^[.,;:)]+/;
/** Lo que hay antes de la última palabra, y esa palabra. */
const partir = (t: string): [string, string] => [t.slice(0, t.lastIndexOf(' ') + 1), t.slice(t.lastIndexOf(' ') + 1)];

/** Texto con negritas y citas numeradas. Las citas seguidas forman un solo botón, fácil de tocar. */
export function Texto({ texto, fuentes, alCitar }: Props) {
  const cita = ({ citas }: { citas: string[] }) => {
    const numeros = citas.map((id) => fuentes.findIndex((x) => x.id === id) + 1).sort((a, b) => a - b).join(', ');
    return (
      <button type="button" class="cita" onClick={() => alCitar(citas)} aria-label={`Ver ${citas.length > 1 ? 'fuentes' : 'fuente'} ${numeros}`}>
        {numeros}
      </button>
    );
  };
  const pieza = (f: Exclude<Fragmento, { citas: string[] }>, t: string): ComponentChildren => {
    if (typeof f === 'string') return t;
    if ('fuerte' in f) return <strong>{t}</strong>;
    return buscarLeccion(f.enlace) ? <a href={enlaces.leccion(f.enlace)}>{t}</a> : `${t} (lección en preparación)`;
  };
  return (
    <>
      {texto.map((f, i) => {
        // Cada cita la dibuja el fragmento anterior: su última palabra, el número y el signo que cierra van juntos.
        if (esCita(f)) return i === 0 || esCita(texto[i - 1]) ? cita(f) : null;
        const entero = typeof f === 'string' ? f : 'fuerte' in f ? f.fuerte : f.texto;
        const t = typeof f === 'string' && esCita(texto[i - 1]) ? f.replace(CIERRE, '') : entero;
        const siguiente = texto[i + 1];
        if (!esCita(siguiente)) return pieza(f, t);
        const despues = texto[i + 2];
        const cierre = typeof despues === 'string' ? CIERRE.exec(despues)?.[0] : undefined;
        const [antes, palabra] = typeof f === 'object' && 'enlace' in f ? ['', t] : partir(t);
        return <>{antes && pieza(f, antes)}<span class="cita-union">{pieza(f, palabra)}{cita(siguiente)}{cierre}</span></>;
      })}
    </>
  );
}
