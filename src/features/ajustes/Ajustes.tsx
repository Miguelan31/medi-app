import { useState } from 'preact/hooks';
import { AVISO_MEDICO, NOMBRE_APP } from '../../config.ts';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { Apariencia } from './Apariencia.tsx';
import { CopiaProgreso } from './CopiaProgreso.tsx';
import { EfectoVidrio } from './EfectoVidrio.tsx';
import { Tope } from './Tope.tsx';
import './ajustes.css';

/** Todo lo que se configura, en un solo lugar. */
export function Ajustes() {
  // Al importar una copia, la clave nueva obliga a leer otra vez los datos.
  const [lectura, setLectura] = useState(0);
  return (
    <div class="ajustes">
      <TituloPagina>Ajustes</TituloPagina>
      <section aria-labelledby="ajustes-ver">
        <h2 id="ajustes-ver">Cómo se ve</h2>
        <div class="panel ajustes-caja"><Apariencia key={`a${lectura}`} /><EfectoVidrio key={`v${lectura}`} /></div>
      </section>
      <section aria-labelledby="ajustes-estudio">
        <h2 id="ajustes-estudio">Estudio</h2>
        <div class="panel ajustes-caja"><Tope key={`t${lectura}`} /></div>
      </section>
      <section aria-labelledby="ajustes-progreso">
        <h2 id="ajustes-progreso">Tu progreso</h2>
        <div class="panel ajustes-caja"><CopiaProgreso alImportar={() => setLectura((n) => n + 1)} /></div>
      </section>
      <section aria-labelledby="ajustes-acerca">
        <h2 id="ajustes-acerca">Acerca de {NOMBRE_APP}</h2>
        <div class="panel ajustes-caja"><p>{AVISO_MEDICO}.</p></div>
      </section>
    </div>
  );
}
