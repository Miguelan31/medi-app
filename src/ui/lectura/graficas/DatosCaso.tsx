import { textoEstado, type Caso, type Serie } from '../../../data/grafica.ts';
import type { Fuente } from '../../../data/leccion.ts';
import { Apartados } from './Marco.tsx';

/** Todo lo que dibuja un caso, en texto. */
export const DatosCaso = ({ caso, series, fuentes }: { caso: Caso; series: Serie[]; fuentes: Fuente[] }) => (
  <ul>
    {caso.bandas.map((b) => (
      <li key={b.titulo}><strong>{b.titulo}.</strong> {b.tramos.map((t) => t.nombre).join(', ')}. <Apartados respaldo={b.respaldo} fuentes={fuentes} /></li>
    ))}
    {caso.momentos.map((m) => (
      <li key={m.nombre}>
        <strong>{m.nombre}.</strong> {m.frase} <Apartados respaldo={m.respaldo} fuentes={fuentes} />
        <ul>
          {series.map((s) => {
            const dato = m.estados[s.id];
            return (
              <li key={s.id}>
                {s.nombre} ({s.grupo.toLowerCase()}): {textoEstado(s, dato?.estado)}. {dato && <Apartados respaldo={dato.respaldo} fuentes={fuentes} />}
              </li>
            );
          })}
        </ul>
      </li>
    ))}
  </ul>
);
