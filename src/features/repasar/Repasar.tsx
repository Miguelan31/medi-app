import { useState } from 'preact/hooks';
import { estudioEnMemoria, useEstudio } from '../../data/progreso.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { EstadoVacio } from '../../ui/EstadoVacio.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { Tope } from './Tope.tsx';
import './repasar.css';

/** Lo que toca hoy y el tope diario. */
export function Repasar() {
  const leido = useEstudio();
  const [, repintar] = useState(0);
  // Al cambiar el tope, lo último está en memoria.
  const repasos = leido && (estudioEnMemoria() ?? leido).repasos;
  return (
    <div class="pila repasar">
      <TituloPagina>Repasar</TituloPagina>
      {repasos && (repasos.cola.length > 0 ? (
        <section class="panel repasar-hoy pila-corta">
          <h2>Para hoy: {repasos.cola.length === 1 ? '1 repaso' : `${repasos.cola.length} repasos`}</h2>
          <p class="secundario">
            Unos {repasos.minutos === 1 ? '1 minuto' : `${repasos.minutos} minutos`}, con los temas mezclados. Primero va lo que está más cerca de olvidarse.
          </p>
          <Boton href={enlaces.repaso}>Empezar a repasar</Boton>
        </section>
      ) : (
        <div class="panel repasar-vacio">
          <EstadoVacio titulo="No hay repasos para hoy" accion={<Boton href={enlaces.temario}>Abrir el temario</Boton>}>
            {repasos.temas.length > 0
              ? 'Cada pregunta vuelve aquí el día que le toca, según cómo la respondiste.'
              : 'Cuando respondas por primera vez una pregunta de una lección o de Práctica, volverá aquí el día que le toque.'}
          </EstadoVacio>
        </div>
      ))}
      {repasos && <Tope tope={repasos.tope} alCambiar={() => repintar((n) => n + 1)} />}
    </div>
  );
}
