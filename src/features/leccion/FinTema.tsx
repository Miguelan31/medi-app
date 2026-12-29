import type { FichaPublicada } from '../../data/contenido.ts';
import type { Leccion } from '../../data/leccion.ts';
import type { Parte } from '../../data/partes.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { ListaPartes } from '../../ui/lectura/ListaPartes.tsx';
import { PlantillaLectura } from '../../ui/lectura/PlantillaLectura.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { filasDe } from './filas.ts';
import { SiguienteLeccion } from './SiguienteLeccion.tsx';
import { TemaCompletado } from './TemaCompletado.tsx';
import { useAvance } from './useAvance.ts';

/** Lo que sigue a la última parte: el tema completado o lo que falta para completarlo. */
export function FinTema({ ficha, leccion, partes }: { ficha: FichaPublicada; leccion: Leccion; partes: Parte[] }) {
  const { listo, leidas, completado } = useAvance(ficha.id, partes);
  const filas = filasDe(ficha.id, partes, leidas);
  const faltan = filas.filter((p) => !p.leida);
  const [primera] = faltan;
  const comun = {
    volver: { href: enlaces.leccion(ficha.id), texto: 'Tema' },
    indice: <nav aria-label="Partes del tema"><p>{ficha.titulo}</p><ListaPartes partes={filas} /></nav>,
  };
  if (!listo) return <PlantillaLectura {...comun}><TituloPagina>{ficha.titulo}</TituloPagina></PlantillaLectura>;
  if (!completado && primera) {
    return (
      <PlantillaLectura {...comun} pie={<Boton href={primera.href}>Leer: {primera.titulo}</Boton>}>
        <TituloPagina>Te falta leer {faltan.length === 1 ? 'una parte' : `${faltan.length} partes`}</TituloPagina>
        <nav aria-label="Te falta leer"><ListaPartes partes={faltan} /></nav>
      </PlantillaLectura>
    );
  }
  return (
    <PlantillaLectura {...comun}>
      <TemaCompletado ficha={ficha} />
      <section class="trozo">
        <h2>Comprueba lo que recuerdas</h2>
        <p>Son {leccion.preguntas.length} preguntas para responder de memoria. Sirven de repaso: hazlas cuando quieras.</p>
        <div><Boton href={enlaces.preguntas(ficha.id)}>Responder las preguntas</Boton></div>
      </section>
      <SiguienteLeccion ficha={ficha} />
    </PlantillaLectura>
  );
}
