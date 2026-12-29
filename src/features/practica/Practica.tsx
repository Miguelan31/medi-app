import { useState } from 'preact/hooks';
import type { Sesion } from '../../data/esquema.ts';
import { descartarSesion, useEstudio } from '../../data/progreso.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { useTinte } from '../../ui/flotante.ts';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { suavizar } from '../../ui/transicion.ts';
import { Elegir } from './Elegir.tsx';
import './practica.css';

/** Una práctica sin terminar: se continúa o se descarta antes de elegir otra. */
function AMedias({ sesion, alDescartar }: { sesion: Sesion; alDescartar: () => void }) {
  const [fallo, setFallo] = useState(false);
  const respondidas = sesion.preguntas.filter((p) => p.elegida).length;
  return (
    <section class="panel practica-bloque pila-corta">
      <h2>Tienes una práctica a medias</h2>
      <p class="secundario">
        Llevas {respondidas} de {sesion.preguntas.length} preguntas. Si la descartas, lo que ya respondiste sigue contando en Progreso.
      </p>
      <div class="acciones practica-acciones">
        <Boton href={enlaces.sesion}>Continuar</Boton>
        <Boton variante="secundario" onClick={() => void descartarSesion().then(alDescartar, () => setFallo(true))}>Descartar</Boton>
      </div>
      {fallo && <p role="alert" class="practica-error">No pudimos descartarla. Vuelve a intentarlo.</p>}
    </section>
  );
}

export function Practica() {
  const estudio = useEstudio();
  const [descartada, setDescartada] = useState(false);
  useTinte('materia');
  const aMedias = descartada ? undefined : estudio?.practica.aMedias;
  return (
    <div class="practica">
      <div class="practica-inicio pila-corta">
        <TituloPagina>Práctica</TituloPagina>
        <p class="secundario">Aquí eliges tú el tema. En Repasar, la app te trae lo que necesitas recuperar.</p>
      </div>
      {aMedias && <AMedias sesion={aMedias} alDescartar={() => suavizar(() => setDescartada(true))} />}
      {estudio && !aMedias && <Elegir eleccion={estudio.practica.eleccion} nivelInicial={estudio.nivel} />}
    </div>
  );
}
