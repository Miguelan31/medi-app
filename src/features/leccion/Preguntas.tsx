import type { FichaPublicada } from '../../data/contenido.ts';
import { useEstudio } from '../../data/progreso.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { EstadoVacio } from '../../ui/EstadoVacio.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { useTinte } from '../../ui/flotante.ts';
import { Ronda } from './Ronda.tsx';
import { SinLeccion } from './SinLeccion.tsx';
import { useLeccion } from './useLeccion.ts';

interface Props {
  ficha: FichaPublicada;
  /** Abre solo las que no se recordaron la última vez. */
  soloPendientes?: boolean;
}

export function Preguntas({ ficha, soloPendientes = false }: Props) {
  const estado = useLeccion(ficha);
  const estudio = useEstudio();
  useTinte('solido');
  const contenido = () => {
    if (estado.fase !== 'lista') return <SinLeccion error={estado.fase === 'error'} reintentar={estado.reintentar} />;
    if (!estudio) return null;
    const ids = estudio.pendientes(ficha);
    const todas = estado.leccion.preguntas;
    const iniciales = soloPendientes ? todas.filter((p) => ids.includes(p.id)) : todas;
    if (iniciales.length > 0) return <Ronda ficha={ficha} leccion={estado.leccion} iniciales={iniciales} />;
    return (
      <EstadoVacio titulo="No tienes preguntas por repasar" accion={<Boton href={enlaces.hoy}>Volver a Hoy</Boton>}>
        Recordaste todas las que respondiste de esta lección.
      </EstadoVacio>
    );
  };
  return (
    <div class="pila preguntas">
      <a class="volver" href={enlaces.leccion(ficha.id)}>Volver a la lección</a>
      <TituloPagina>{soloPendientes ? 'Por repasar' : 'Preguntas'}: {ficha.titulo}</TituloPagina>
      {contenido()}
    </div>
  );
}
