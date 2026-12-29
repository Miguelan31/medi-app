import { useEstudio } from '../../data/progreso.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { EstadoVacio } from '../../ui/EstadoVacio.tsx';
import { FilaLeccion } from '../../ui/FilaLeccion.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { Falladas } from './Falladas.tsx';
import './repasar.css';

export function Repasar() {
  const estudio = useEstudio();
  const falladas = estudio?.practica.falladas;
  return (
    <div class="pila repasar">
      <TituloPagina>Repasar</TituloPagina>
      {falladas && falladas.length > 0 && <Falladas falladas={falladas} aMedias={estudio.practica.aMedias !== undefined} />}
      {estudio && (estudio.practicadas.length > 0 ? (
        <section class="repasar-grupo" aria-labelledby="repasar-lecciones">
          <h2 id="repasar-lecciones">Preguntas de las lecciones</h2>
          <p class="secundario">Repite cuando quieras las preguntas de memoria que ya respondiste.</p>
          <ul class="panel lista">
            {estudio.practicadas.map((l) => (
              <FilaLeccion key={l.id} leccion={l} href={enlaces.preguntas(l.id)}
                detalle={`Recuerdas ${estudio.recordadas(l)} de ${l.publicada.preguntas.length}`} />
            ))}
          </ul>
        </section>
      ) : falladas?.length === 0 && (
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
