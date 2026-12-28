import { useEstudio } from '../../data/progreso.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { EstadoVacio } from '../../ui/EstadoVacio.tsx';
import { FilaLeccion } from '../../ui/FilaLeccion.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import './repasar.css';

export function Repasar() {
  const estudio = useEstudio();
  return (
    <div class="pila repasar">
      <TituloPagina>Repasar</TituloPagina>
      {estudio && (estudio.practicadas.length > 0 ? (
        <>
          <p class="secundario">Repite cuando quieras las preguntas de las lecciones que ya practicaste.</p>
          <ul class="panel lista">
            {estudio.practicadas.map((l) => (
              <FilaLeccion key={l.id} leccion={l} href={enlaces.preguntas(l.id)}
                detalle={`Recuerdas ${estudio.recordadas(l)} de ${l.publicada.preguntas.length}`} />
            ))}
          </ul>
        </>
      ) : (
        <div class="panel repasar-vacio">
          <EstadoVacio titulo="No tienes nada pendiente"
            accion={<Boton href={enlaces.temario}>Abrir el temario</Boton>}>
            Cuando respondas las preguntas de una lección, podrás repetirlas desde aquí. Al responderlas todas,
            la lección queda completada y vuelve dorado un tramo de su tomo.
          </EstadoVacio>
        </div>
      ))}
    </div>
  );
}
