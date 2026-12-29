import type { FichaPublicada } from '../../data/contenido.ts';
import { useEstudio } from '../../data/progreso.ts';
import { enlaces } from '../../ui/enlaces.ts';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { useTinte } from '../../ui/flotante.ts';
import { Ronda } from './Ronda.tsx';
import { SinLeccion } from './SinLeccion.tsx';
import { useLeccion } from './useLeccion.ts';

export function Preguntas({ ficha }: { ficha: FichaPublicada }) {
  const estado = useLeccion(ficha);
  const estudio = useEstudio();
  useTinte('solido');
  const contenido = () => {
    if (estado.fase !== 'lista') return <SinLeccion error={estado.fase === 'error'} reintentar={estado.reintentar} />;
    if (!estudio) return null;
    return <Ronda ficha={ficha} leccion={estado.leccion} iniciales={estado.leccion.preguntas} />;
  };
  return (
    <div class="pila preguntas">
      <a class="volver" href={enlaces.leccion(ficha.id)}>Volver a la lección</a>
      <TituloPagina>Preguntas: {ficha.titulo}</TituloPagina>
      {contenido()}
    </div>
  );
}
