import type { Bloque, Fuente } from '../../data/leccion.ts';
import { trozos, type Trozo } from '../../data/trozos.ts';
import { Bloques } from './Bloques.tsx';
import type { AlCitar } from './Texto.tsx';

interface Props {
  bloques: Bloque[];
  fuentes: Fuente[];
  alCitar: AlCitar;
}

/** Filas de la cuadrícula de dos columnas: una por cada pieza de texto, y la última se queda con el espacio que sobre. */
const filasDe = ({ subtitulo, bloques }: Trozo): string =>
  [...Array<string>(Math.max(0, bloques.length - (subtitulo ? 1 : 2))).fill('auto'), '1fr'].join(' ');

/** Una parte, subtítulo a subtítulo. El dibujo va antes de lo que explica y, en computador, al lado. */
export const Trozos = ({ bloques, ...resto }: Props) => (
  <>
    {trozos(bloques).map((t, i) => {
      const texto = <Bloques bloques={t.bloques} {...resto} />;
      if (t.consulta && t.subtitulo) {
        return <section key={i} class="trozo"><div class="consulta"><h2 class="consulta-titulo" data-parte={t.subtitulo.id} tabIndex={-1}>En la consulta</h2>{texto}</div></section>;
      }
      const dos = t.dibujo && t.bloques.length > (t.subtitulo ? 0 : 1);
      return (
        <section key={i} class={dos ? 'trozo trozo-dos' : 'trozo'} style={dos ? { '--filas': filasDe(t) } : undefined}>
          {t.subtitulo && <h2 data-parte={t.subtitulo.id} tabIndex={-1}>{t.subtitulo.texto}</h2>}
          {texto}
        </section>
      );
    })}
  </>
);
