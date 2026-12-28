import type { FichaPublicada } from '../../data/contenido.ts';
import { nombreNivel } from '../../data/materias.ts';
import { enlaces } from '../../ui/enlaces.ts';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { SinLeccion } from './SinLeccion.tsx';
import { TextoLeccion } from './TextoLeccion.tsx';
import { useLeccion } from './useLeccion.ts';

export function Leccion({ ficha }: { ficha: FichaPublicada }) {
  const estado = useLeccion(ficha);
  const volver = { href: enlaces.materia(ficha.materia, ficha.nivel), texto: 'Volver al tomo' };
  const encabezado = (
    <>
      <p class="secundario">Lección {ficha.orden} · {nombreNivel(ficha.nivel)} · {ficha.publicada.minutos} min</p>
      <TituloPagina>{ficha.titulo}</TituloPagina>
      {ficha.publicada.borrador && <p class="etiqueta-borrador">Borrador sin revisar</p>}
    </>
  );
  if (estado.fase === 'lista') {
    return <TextoLeccion ficha={ficha} leccion={estado.leccion} volver={volver} encabezado={encabezado} />;
  }
  return <div class="pila"><a class="volver" href={volver.href}>{volver.texto}</a>{encabezado}<SinLeccion error={estado.fase === 'error'} reintentar={estado.reintentar} /></div>;
}
