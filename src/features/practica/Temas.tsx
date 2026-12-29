import { useLayoutEffect, useRef } from 'preact/hooks';
import type { FichaConPractica } from '../../data/contenido.ts';
import { nombreModulo } from '../../data/modulos.ts';
import { porModulo } from '../../data/orden.ts';
import { Desplegable } from '../../ui/Desplegable.tsx';
import { Icono } from '../../ui/Icono.tsx';

interface CasillaProps {
  nombre: string;
  /** `parcial`: solo algunos de sus temas. */
  marcada: boolean | 'parcial';
  /** Solo el cuadrito: el nombre va aparte y sirve para otra cosa. */
  sola?: boolean;
  alCambiar: () => void;
}

function Casilla({ nombre, marcada, sola, alCambiar }: CasillaProps) {
  const caja = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (caja.current) caja.current.indeterminate = marcada === 'parcial';
  }, [marcada]);
  return (
    <label class={sola ? 'casilla casilla-sola' : 'casilla'}>
      <input ref={caja} type="checkbox" checked={marcada === true} onChange={alCambiar} />
      <span class="casilla-marca" aria-hidden="true"><Icono nombre="bien" /></span>
      {sola ? <span class="solo-lector">Todo {nombre}</span> : <span class="casilla-texto"><strong>{nombre}</strong></span>}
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

/** Con el módulo cerrado también se sabe si solo van algunos de sus temas. */
const resumen = (suyos: number, total: number): string =>
  suyos > 0 && suyos < total ? `${suyos} de ${total} temas` : total === 1 ? '1 tema' : `${total} temas`;

/** El cuadrito marca el módulo entero; su nombre lo despliega para elegir temas sueltos. */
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
              <Casilla sola nombre={nombreModulo(modulo)} marcada={todos || (suyos > 0 && 'parcial')} alCambiar={() => cambiar(ids, !todos)} />
              <Desplegable clase="modulo-temas" abierto={abiertos.has(modulo)}
                alCambiar={(abierto) => void (abierto ? abiertos.add(modulo) : abiertos.delete(modulo))}
                titulo={<span class="casilla-texto"><strong>{nombreModulo(modulo)}</strong><span class="secundario">{resumen(suyos, ids.length)}</span></span>}>
                <ul>
                  {lecciones.map((l) => {
                    const marcada = elegidos.includes(l.id);
                    return <li key={l.id}><Casilla nombre={l.titulo} marcada={marcada} alCambiar={() => cambiar([l.id], !marcada)} /></li>;
                  })}
                </ul>
              </Desplegable>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
