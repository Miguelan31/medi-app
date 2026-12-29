import type { Bloque, Fragmento, Fuente } from '../../data/leccion.ts';
import { FiguraDiferida } from './graficas/FiguraDiferida.tsx';
import { Ilustracion } from './Ilustracion.tsx';
import { Texto, type AlCitar } from './Texto.tsx';
import './grafico.css';

interface Props {
  bloques: Bloque[];
  fuentes: Fuente[];
  alCitar: AlCitar;
}

/** Dibuja cada tipo de bloque de una lección. */
export function Bloques({ bloques, fuentes, alCitar }: Props) {
  const texto = (t: Fragmento[]) => <Texto texto={t} fuentes={fuentes} alCitar={alCitar} />;
  return (
    <>
      {bloques.map((b, i) => {
        switch (b.tipo) {
          case 'subtitulo': return <h3 key={i} data-parte={b.id} tabIndex={-1}>{b.texto}</h3>;
          case 'parrafo': return <p key={i}>{texto(b.texto)}</p>;
          case 'lista': {
            const Lista = b.ordenada ? 'ol' : 'ul';
            return <Lista key={i} class="puntos">{b.puntos.map((p, j) => <li key={j}>{texto(p)}</li>)}</Lista>;
          }
          case 'grafico': return (
            // El SVG es un archivo propio del repositorio, no contenido externo.
            <figure key={i} class="grafico">
              <div dangerouslySetInnerHTML={{ __html: b.svg }} />
              <figcaption>{b.pie}</figcaption>
            </figure>
          );
          case 'ilustracion': return <Ilustracion key={i} svg={b.svg} pie={b.pie} />;
          case 'interactiva': return <FiguraDiferida key={i} grafica={b.grafica} fuentes={fuentes} alCitar={alCitar} />;
          case 'tabla': return (
            // Los roles se declaran porque en celular cada fila se apila y el navegador deja de verla como tabla.
            <table key={i} role="table" class="tabla">
              <thead role="rowgroup">
                <tr role="row">{b.cabecera.map((c, j) => <th key={j} role="columnheader" scope="col">{texto(c)}</th>)}</tr>
              </thead>
              <tbody role="rowgroup">
                {b.filas.map((fila, j) => (
                  <tr key={j} role="row">
                    {fila.map((c, k) => k === 0
                      ? <th key={k} role="rowheader" scope="row">{texto(c)}</th>
                      : (
                        <td key={k} role="cell">
                          <span class="tabla-etiqueta" aria-hidden="true">{b.cabecera[k]?.join('')}</span>
                          <span>{texto(c)}</span>
                        </td>
                      ))}
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
      })}
    </>
  );
}
