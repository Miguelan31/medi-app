import { useLayoutEffect, useRef } from 'preact/hooks';
import type { FichaConPractica } from '../../data/contenido.ts';
import { nombreModulo } from '../../data/modulos.ts';
import { porModulo } from '../../data/orden.ts';
import { Icono } from '../../ui/Icono.tsx';

interface CasillaProps {
  nombre: string;
  detalle?: string;
  /** `parcial`: solo algunos de sus temas. */
  marcada: boolean | 'parcial';
  alCambiar: () => void;
}

function Casilla({ nombre, detalle, marcada, alCambiar }: CasillaProps) {
  const caja = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (caja.current) caja.current.indeterminate = marcada === 'parcial';
  }, [marcada]);
  return (
    <label class="casilla">
      <input ref={caja} type="checkbox" checked={marcada === true} onChange={alCambiar} />
      <span class="casilla-marca" aria-hidden="true"><Icono nombre="bien" /></span>
      <span class="casilla-texto"><strong>{nombre}</strong>{detalle && <span class="secundario">{detalle}</span>}</span>
    </label>
  );
}

/** Módulos desplegados. Se recuerdan mientras la app siga abierta. */
const abiertos = new Set<string>();

interface Props {
  temas: FichaConPractica[];
  elegidos: string[];
  alElegir: (temas: string[]) => void;
}

/** Módulos completos o, al desplegarlos, temas sueltos. */
export function Temas({ temas, elegidos, alElegir }: Props) {
  const cambiar = (ids: string[], poner: boolean): void =>
    alElegir(poner ? [...new Set([...elegidos, ...ids])] : elegidos.filter((t) => !ids.includes(t)));
  return (
    <section aria-labelledby="practica-temas">
      <h2 id="practica-temas">¿De qué temas?</h2>
      <ul class="practica-lista">
        {porModulo(temas).map(({ modulo, lecciones }) => {
          const ids = lecciones.map((l) => l.id);
          const suyos = ids.filter((id) => elegidos.includes(id)).length;
          const todos = suyos === ids.length;
          return (
            <li key={modulo} class="practica-modulo">
              <Casilla nombre={nombreModulo(modulo)} detalle={ids.length === 1 ? '1 tema' : `${ids.length} temas`}
                marcada={todos || (suyos > 0 && 'parcial')} alCambiar={() => cambiar(ids, !todos)} />
              <details open={abiertos.has(modulo)} onToggle={(e) => void (e.currentTarget.open ? abiertos.add(modulo) : abiertos.delete(modulo))}>
                <summary><span class="solo-lector">Temas de {nombreModulo(modulo)}</span></summary>
                <ul>
                  {lecciones.map((l) => {
                    const marcada = elegidos.includes(l.id);
                    return <li key={l.id}><Casilla nombre={l.titulo} marcada={marcada} alCambiar={() => cambiar([l.id], !marcada)} /></li>;
                  })}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
