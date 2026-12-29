import { useState } from 'preact/hooks';
import { leccionesDe, tienePractica } from '../../data/contenido.ts';
import { NIVELES, type NivelId } from '../../data/materias.ts';
import { ajustarCantidad, type Eleccion } from '../../data/practica.ts';
import { recordarEleccion } from '../../data/progreso.ts';
import { empezarSesion } from '../../data/sesion.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { Pestanas } from '../../ui/Pestanas.tsx';
import { suavizar } from '../../ui/transicion.ts';
import { Cantidad } from './Cantidad.tsx';
import { Temas } from './Temas.tsx';

const conPreguntas = (nivel: NivelId): string[] => leccionesDe(nivel).filter(tienePractica).map((l) => l.id);

/** La primera vez se proponen todos los temas del nivel y 10 preguntas. */
function inicial(previa: Eleccion | undefined, nivel: NivelId): Eleccion {
  if (!previa) return { nivel, temas: conPreguntas(nivel), cantidad: 10, personal: false };
  const disponibles = conPreguntas(previa.nivel);
  return { ...previa, temas: previa.temas.filter((t) => disponibles.includes(t)) };
}

interface Props {
  eleccion: Eleccion | undefined;
  nivelInicial: NivelId;
}

/** Nivel, temas y cantidad. La última elección se recuerda al empezar. */
export function Elegir({ eleccion, nivelInicial }: Props) {
  const [elegido, setElegido] = useState(() => inicial(eleccion, nivelInicial));
  const [aviso, setAviso] = useState<string>();
  const [ocupado, setOcupado] = useState(false);
  const { nivel, temas } = elegido;
  const lecciones = leccionesDe(nivel);
  const claves = lecciones.filter(tienePractica).filter((l) => temas.includes(l.id))
    .flatMap((l) => l.practica.preguntas.map((pregunta) => ({ leccion: l.id, pregunta })));
  // Se ajusta solo lo que se muestra: al sumar temas vuelve la cantidad que se había pedido.
  const { cantidad, personal } = ajustarCantidad(elegido, claves.length);

  const cambiar = (parte: Partial<Eleccion>): void => {
    setAviso(undefined);
    setElegido((e) => ({ ...e, ...parte }));
  };
  const empezar = async (): Promise<void> => {
    if (!claves.length) return setAviso('Elige al menos un tema.');
    setAviso(undefined);
    setOcupado(true);
    try {
      await empezarSesion(claves, cantidad);
      await recordarEleccion({ nivel, temas, cantidad, personal }).catch(() => undefined);
      location.hash = enlaces.sesion;
    } catch {
      setAviso('No pudimos abrir las preguntas. Necesitas internet la primera vez que practicas cada tema.');
      setOcupado(false);
    }
  };

  return (
    <>
      <div class="practica-nivel" data-nivel={nivel}>
        <Pestanas id="practica-nivel" etiqueta="Nivel" opciones={NIVELES} activa={nivel}
          alElegir={(id) => suavizar(() => cambiar({ nivel: id, temas: conPreguntas(id) }))} />
      </div>
      <div id="practica-nivel-panel" class="practica-panel" role="tabpanel" aria-labelledby={`practica-nivel-${nivel}`}>
        <Temas key={nivel} lecciones={lecciones} elegidos={temas} alElegir={(t) => cambiar({ temas: t })} />
        {conPreguntas(nivel).length > 0 && (
          <>
            <Cantidad cantidad={cantidad} personal={personal} disponibles={claves.length} temas={temas.length}
              alElegir={cambiar} />
            <div class="practica-empezar">
              {aviso && <p role="alert" class="practica-error">{aviso}</p>}
              <Boton ocupado={ocupado} onClick={() => void empezar()}>
                {!claves.length ? 'Empezar' : cantidad === 1 ? 'Empezar 1 pregunta' : `Empezar ${cantidad} preguntas`}
              </Boton>
            </div>
          </>
        )}
      </div>
    </>
  );
}
