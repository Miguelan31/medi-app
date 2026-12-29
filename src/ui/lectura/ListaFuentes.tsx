import { TIPOS_FUENTE, type Fuente } from '../../data/leccion.ts';

const enTexto = (fecha: string): string =>
  new Date(`${fecha}T00:00:00Z`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Fuentes con su número, año, tipo y enlace. `ids` limita la lista a una cita. */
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
          {/* Las lecciones guardadas antes de tener este dato no lo muestran. */}
          {f.tipo && <p>{TIPOS_FUENTE[f.tipo]}{f.evidencia ? `. Nivel de evidencia: ${f.evidencia}` : ''}.</p>}
          {(f.nota || f.consulta) && <p class="secundario">{[f.nota, f.consulta && `Consultada el ${enTexto(f.consulta)}.`].filter(Boolean).join(' ')}</p>}
        </div>
      </li>
    ))}
  </ul>
);
