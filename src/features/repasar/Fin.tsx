import { useLayoutEffect, useRef } from 'preact/hooks';
import type { Ronda } from '../../data/ronda.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';

/** Cómo fue la ronda y dónde se explica lo que se falló. */
export function Fin({ ronda: { total, falladas, faltan }, enfocar }: { ronda: Ronda; enfocar: boolean }) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (!enfocar) return;
    titulo.current?.focus({ preventScroll: true });
    scrollTo(0, 0);
  }, []);
  return (
    <div class="panel-solido sesion-tarjeta repaso-fin">
      <h2 ref={titulo} class="resultado-titulo" tabIndex={-1}>Recordaste {total - falladas.length} de {total}</h2>
      <p class="secundario">Terminaste los repasos de hoy.{falladas.length > 0 && ' Lo que fallaste vuelve mañana.'}</p>
      {faltan > 0 && <p class="secundario">{faltan === 1 ? 'Quedó 1 pregunta' : `Quedaron ${faltan} preguntas`} sin abrir. Ábrelas cuando tengas internet.</p>}
      <div class="acciones"><Boton href={enlaces.hoy}>Volver a Hoy</Boton></div>
      {falladas.length > 0 && (
        <div>
          <h3>Para revisar</h3>
          <ul class="lista repaso-falladas">
            {falladas.map(({ id, tipo, leccion, pregunta }) => (
              <li key={id}>
                <span>{tipo === 'memoria' ? pregunta.pregunta : pregunta.enunciado}</span>
                {pregunta.seccion && <a class="correccion-leccion" href={enlaces.parte(leccion, pregunta.seccion, 'repaso')}>Ver esta parte en la lección</a>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
