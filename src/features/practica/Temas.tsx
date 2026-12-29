import { tienePractica, type FichaLeccion } from '../../data/contenido.ts';
import { Desplegable } from '../../ui/Desplegable.tsx';
import { Icono } from '../../ui/Icono.tsx';

interface CasillaProps {
  nombre: string;
  detalle: string;
  marcada: boolean;
  alCambiar: () => void;
}

const Casilla = ({ nombre, detalle, marcada, alCambiar }: CasillaProps) => (
  <li>
    <label class="tema">
      <input type="checkbox" checked={marcada} onChange={alCambiar} />
      <span class="tema-marca" aria-hidden="true"><Icono nombre="bien" /></span>
      <span class="tema-texto"><span class="tema-nombre">{nombre}</span><span class="secundario">{detalle}</span></span>
    </label>
  </li>
);

const contar = (n: number): string => (n === 1 ? '1 pregunta' : `${n} preguntas`);

interface Props {
  lecciones: FichaLeccion[];
  elegidos: string[];
  alElegir: (temas: string[]) => void;
}

/** Los temas con preguntas se marcan; los demás solo se anuncian. */
export function Temas({ lecciones, elegidos, alElegir }: Props) {
  const listos = lecciones.filter(tienePractica);
  const faltan = lecciones.filter((l) => !tienePractica(l));
  const todos = listos.every((l) => elegidos.includes(l.id));
  return (
    <section class="panel practica-bloque" aria-labelledby="practica-temas">
      <h2 id="practica-temas">Temas</h2>
      {listos.length > 0 ? (
        <ul class="lista">
          <Casilla nombre="Todos los disponibles" detalle={contar(listos.reduce((n, l) => n + l.practica.preguntas.length, 0))}
            marcada={todos} alCambiar={() => alElegir(todos ? [] : listos.map((l) => l.id))} />
          {listos.map((l) => (
            <Casilla key={l.id} nombre={l.titulo} detalle={`${contar(l.practica.preguntas.length)}${l.practica.borrador ? ' · borrador' : ''}`}
              marcada={elegidos.includes(l.id)}
              alCambiar={() => alElegir(elegidos.includes(l.id) ? elegidos.filter((t) => t !== l.id) : [...elegidos, l.id])} />
          ))}
        </ul>
      ) : (
        <p class="secundario">Las preguntas de este nivel están en preparación. Aparecerán aquí cuando estén revisadas.</p>
      )}
      {faltan.length > 0 && (
        <Desplegable clase="temas-faltan" titulo={`En preparación (${faltan.length})`}>
          <ul>{faltan.map((l) => <li key={l.id}>{l.titulo}</li>)}</ul>
        </Desplegable>
      )}
    </section>
  );
}
