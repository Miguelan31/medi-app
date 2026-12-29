import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { buscarLeccion } from '../../data/contenido.ts';
import { FRASES } from '../../data/dominio.ts';
import { estudioEnMemoria } from '../../data/progreso.ts';
import type { Ronda } from '../../data/ronda.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { MedidaCuestionario } from '../../ui/memoria/MedidaCuestionario.tsx';

const Cambio = ({ antes, ahora }: { antes: string | number | undefined; ahora: string | number }) => (
  <span>{antes !== undefined && antes !== ahora && <span class="secundario">{antes} → </span>}<strong>{ahora}</strong></span>
);

/** Lo que cambió con estas respuestas: los temas que se tocaron y lo que queda para hoy. */
function Cambios({ ronda: { antes, turnos, falladas } }: { ronda: Ronda }) {
  const repasos = estudioEnMemoria()?.repasos;
  if (!repasos) return null;
  const tocados = new Set([...turnos, ...falladas].map((t) => t.leccion));
  return (
    <div>
      <h3>Lo que cambió</h3>
      <ul class="repaso-cambios">
        {repasos.temas.filter((t) => tocados.has(t.ficha.id)).map(({ ficha, frase }) => {
          const previa = antes.frases.get(ficha.id);
          return <li key={ficha.id}><span>{ficha.titulo}</span><Cambio antes={previa && FRASES[previa].texto} ahora={FRASES[frase].texto} /></li>;
        })}
        <li><span>Repasos para hoy</span><Cambio antes={antes.hoy} ahora={repasos.cola.length} /></li>
      </ul>
    </div>
  );
}

/** Cómo fue la ronda, qué cambió y dónde se explica lo que se falló. */
export function Fin({ ronda, enfocar, alRepetir }: { ronda: Ronda; enfocar: boolean; alRepetir: (otra: Ronda) => void }) {
  const { total, falladas, faltan, desde } = ronda;
  const tema = ronda.tema ? buscarLeccion(ronda.tema) : undefined;
  const [otro, setOtro] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (!enfocar) return;
    titulo.current?.focus({ preventScroll: true });
    scrollTo(0, 0);
  }, []);
  return (
    <div class="panel-solido sesion-tarjeta repaso-fin">
      <h2 ref={titulo} class="resultado-titulo" tabIndex={-1}>{tema ? 'Acertaste' : 'Recordaste'} {total - falladas.length} de {total}</h2>
      <p class="secundario">{tema ? 'Terminaste tu cuestionario.' : 'Terminaste los repasos de hoy.'}{falladas.length > 0 && ' Lo que fallaste vuelve mañana.'}</p>
      {faltan > 0 && <p class="secundario">{faltan === 1 ? 'Quedó 1 pregunta' : `Quedaron ${faltan} preguntas`} sin abrir. Ábrelas cuando tengas internet.</p>}
      <Cambios ronda={ronda} />
      <div class="acciones">
        <Boton href={enlaces[desde]}>{desde === 'progreso' ? 'Volver a Progreso' : 'Volver a Repasar'}</Boton>
        {tema && <Boton variante="secundario" onClick={() => setOtro(true)}>Otro cuestionario de este tema</Boton>}
      </div>
      {tema && otro && <MedidaCuestionario ficha={tema} desde={desde} alCerrar={() => setOtro(false)} alCrear={alRepetir} />}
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
