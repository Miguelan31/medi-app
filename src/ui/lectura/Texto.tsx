import { buscarLeccion } from '../../data/contenido.ts';
import type { Fragmento, Fuente } from '../../data/leccion.ts';
import { enlaces } from '../enlaces.ts';

export type AlCitar = (ids: string[]) => void;
interface Props {
  texto: Fragmento[];
  fuentes: Fuente[];
  alCitar: AlCitar;
}

/** Texto con negritas y citas numeradas. Las citas seguidas forman un solo botón, fácil de tocar. */
export const Texto = ({ texto, fuentes, alCitar }: Props) => (
  <>
    {texto.map((f, i) => {
      if (typeof f === 'string') {
        const siguiente = texto[i + 1];
        // La última palabra va con su cita, para que el número no quede solo en otra línea.
        return typeof siguiente === 'object' && 'citas' in siguiente ? f.slice(0, f.lastIndexOf(' ') + 1) : f;
      }
      if ('fuerte' in f) return <strong key={i}>{f.fuerte}</strong>;
      if ('enlace' in f) {
        const publicada = buscarLeccion(f.enlace);
        return publicada ? <a key={i} href={enlaces.leccion(f.enlace)}>{f.texto}</a> : `${f.texto} (lección en preparación)`;
      }
      const numeros = f.citas.map((id) => fuentes.findIndex((x) => x.id === id) + 1).sort((a, b) => a - b).join(', ');
      const previo = texto[i - 1];
      return (
        <span key={i} class="cita-union">
          {typeof previo === 'string' && previo.slice(previo.lastIndexOf(' ') + 1)}
          <button type="button" class="cita" onClick={() => alCitar(f.citas)}
            aria-label={`Ver ${f.citas.length > 1 ? 'fuentes' : 'fuente'} ${numeros}`}>
            {numeros}
          </button>
        </span>
      );
    })}
  </>
);
