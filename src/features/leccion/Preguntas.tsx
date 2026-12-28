import type { FichaPublicada } from '../../data/contenido.ts';
import { enlaces } from '../../ui/enlaces.ts';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { Ronda } from './Ronda.tsx';
import { SinLeccion } from './SinLeccion.tsx';
import { useLeccion } from './useLeccion.ts';

export function Preguntas({ ficha }: { ficha: FichaPublicada }) {
  const estado = useLeccion(ficha);
  return (
    <div class="pila preguntas">
      <a class="volver" href={enlaces.leccion(ficha.id)}>Volver a la lección</a>
      <TituloPagina>Preguntas: {ficha.titulo}</TituloPagina>
      {estado.fase === 'lista'
        ? <Ronda ficha={ficha} leccion={estado.leccion} />
        : <SinLeccion error={estado.fase === 'error'} reintentar={estado.reintentar} />}
    </div>
  );
}
