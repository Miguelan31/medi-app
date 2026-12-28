import { useRef } from 'preact/hooks';
import './pestanas.css';

interface Props<Id extends string> {
  /** Prefijo de los ids; el panel debe ser `<id>-panel` y nombrarse con `<id>-<opción activa>`. */
  id: string;
  etiqueta: string;
  opciones: readonly { id: Id; nombre: string }[];
  activa: Id;
  alElegir: (id: Id) => void;
}

/** Pestañas accesibles: flechas, Inicio y Fin cambian de opción. */
export function Pestanas<Id extends string>({ id, etiqueta, opciones, activa, alElegir }: Props<Id>) {
  const lista = useRef<HTMLDivElement>(null);
  const alTeclear = (e: KeyboardEvent): void => {
    const i = opciones.findIndex((o) => o.id === activa);
    const ultima = opciones.length - 1;
    const destino = {
      ArrowRight: i === ultima ? 0 : i + 1,
      ArrowLeft: i === 0 ? ultima : i - 1,
      Home: 0,
      End: ultima,
    }[e.key];
    const siguiente = destino === undefined ? undefined : opciones[destino];
    if (!siguiente) return;
    e.preventDefault();
    alElegir(siguiente.id);
    lista.current?.querySelector<HTMLElement>(`#${id}-${siguiente.id}`)?.focus();
  };
  return (
    <div ref={lista} class="pestanas" role="tablist" aria-label={etiqueta} onKeyDown={alTeclear}>
      {opciones.map((o) => (
        <button key={o.id} id={`${id}-${o.id}`} type="button" role="tab" aria-controls={`${id}-panel`}
          aria-selected={o.id === activa} tabIndex={o.id === activa ? 0 : -1} onClick={() => alElegir(o.id)}>
          {o.nombre}
        </button>
      ))}
    </div>
  );
}
