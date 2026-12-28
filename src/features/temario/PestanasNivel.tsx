import { useRef } from 'preact/hooks';
import { NIVELES, type MateriaId, type NivelId } from '../../data/materias.ts';
import { enlaces } from '../../ui/enlaces.ts';

/** Pestañas accesibles: flechas, Inicio y Fin cambian de nivel. */
export function PestanasNivel({ materia, nivel }: { materia: MateriaId; nivel: NivelId }) {
  const lista = useRef<HTMLDivElement>(null);
  // Se reemplaza la dirección para que "atrás" salga del tomo y no recorra pestañas.
  const abrir = (id: NivelId): void => location.replace(enlaces.materia(materia, id));

  const alTeclear = (e: KeyboardEvent): void => {
    const i = NIVELES.findIndex((n) => n.id === nivel);
    const ultimo = NIVELES.length - 1;
    const destino = {
      ArrowRight: i === ultimo ? 0 : i + 1,
      ArrowLeft: i === 0 ? ultimo : i - 1,
      Home: 0,
      End: ultimo,
    }[e.key];
    const siguiente = destino === undefined ? undefined : NIVELES[destino];
    if (!siguiente) return;
    e.preventDefault();
    abrir(siguiente.id);
    lista.current?.querySelector<HTMLElement>(`#nivel-${siguiente.id}`)?.focus();
  };

  return (
    <div ref={lista} class="pestanas" role="tablist" aria-label="Nivel" onKeyDown={alTeclear}>
      {NIVELES.map((n) => (
        <button key={n.id} id={`nivel-${n.id}`} type="button" role="tab" aria-controls="panel-nivel"
          aria-selected={n.id === nivel} tabIndex={n.id === nivel ? 0 : -1} onClick={() => abrir(n.id)}>
          {n.nombre}
        </button>
      ))}
    </div>
  );
}
