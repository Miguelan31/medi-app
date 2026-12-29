import type { Bloque, Fragmento, Fuente } from '../../data/leccion.ts';
import { FiguraDiferida } from './graficas/FiguraDiferida.tsx';
import { avisoClinico } from '../../data/trozos.ts';
import { Numeradas, Tabla } from './Filas.tsx';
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
          // Los subtítulos los dibuja Trozos.
          case 'subtitulo': return null;
          case 'parrafo': {
            const aviso = avisoClinico(b.texto);
            return aviso
              ? <div key={i} class="consulta" role="note" aria-label={aviso.titulo}><p class="consulta-titulo">{aviso.titulo}</p><p>{texto(aviso.texto)}</p></div>
              : <p key={i}>{texto(b.texto)}</p>;
          }
          case 'lista': {
            if (b.numeros) return <Numeradas key={i} numeros={b.numeros}>{b.puntos.map((p, j) => <p key={j}>{texto(p)}</p>)}</Numeradas>;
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
          case 'tabla': return <Tabla key={i} tabla={b} escribir={texto} />;
        }
      })}
    </>
  );
}
