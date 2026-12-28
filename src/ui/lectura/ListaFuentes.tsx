import type { Fuente } from '../../data/leccion.ts';

/** Fuentes con su número, año y enlace. `ids` limita la lista a una cita. */
export const ListaFuentes = ({ fuentes, ids }: { fuentes: Fuente[]; ids?: string[] }) => (
  <ul class="fuentes">
    {fuentes.map((f, i) => (!ids || ids.includes(f.id)) && (
      <li key={f.id}>
        <span class="fuente-numero">{i + 1}</span>
        <div>
          <a href={f.enlace} target="_blank" rel="noopener noreferrer">
            {f.titulo}<span class="solo-lector"> (se abre en otra pestaña)</span>
          </a>
          <p>{f.organizacion}, {f.anio}.</p>
          {f.nota && <p class="secundario">{f.nota}</p>}
        </div>
      </li>
    ))}
  </ul>
);
