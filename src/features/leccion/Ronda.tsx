import { useState } from 'preact/hooks';
import type { FichaPublicada } from '../../data/contenido.ts';
import type { Leccion, Pregunta } from '../../data/leccion.ts';
import { guardarValoracion, plazosDe } from '../../data/progreso.ts';
import type { Nota } from '../../data/repaso.ts';
import { TarjetaPregunta } from '../../ui/lectura/TarjetaPregunta.tsx';
import { suavizar } from '../../ui/transicion.ts';
import { Resultado } from './Resultado.tsx';

interface Props {
  ficha: FichaPublicada;
  leccion: Leccion;
  /** Preguntas de la primera vuelta. */
  iniciales: Pregunta[];
}

/** Una vuelta por las preguntas. Cada respuesta se guarda al valorarla. */
export function Ronda({ ficha, leccion, iniciales }: Props) {
  const [preguntas, setPreguntas] = useState(iniciales);
  const [posicion, setPosicion] = useState(0);
  const [revelada, setRevelada] = useState(false);
  const [pendientes, setPendientes] = useState<Pregunta[]>([]);
  const [guardando, setGuardando] = useState(false);
  const [fallo, setFallo] = useState(false);
  const pregunta = preguntas[posicion];

  const empezar = (nuevas: Pregunta[]): void => {
    setPreguntas(nuevas);
    setPosicion(0);
    setPendientes([]);
  };

  const valorar = async (nota: Nota): Promise<void> => {
    if (!pregunta || guardando) return;
    setGuardando(true);
    try {
      await guardarValoracion(ficha.id, pregunta.id, nota);
      setFallo(false);
      suavizar(() => {
        if (nota === 1) setPendientes([...pendientes, pregunta]);
        setRevelada(false);
        setPosicion(posicion + 1);
        setGuardando(false);
      });
      return;
    } catch {
      setFallo(true);
    }
    setGuardando(false);
  };

  if (!pregunta) {
    return (
      <Resultado ficha={ficha} total={preguntas.length} pendientes={pendientes}
        alRepetir={() => suavizar(() => empezar(pendientes.length ? pendientes : leccion.preguntas))} />
    );
  }
  return (
    <TarjetaPregunta pregunta={pregunta} posicion={`Pregunta ${posicion + 1} de ${preguntas.length}`}
      fuentes={leccion.fuentes} revelada={revelada} alRevelar={() => suavizar(() => setRevelada(true))}
      plazos={revelada ? plazosDe(ficha.id, pregunta.id) : undefined} alValorar={(n) => void valorar(n)}
      aviso={fallo && (
        <p role="alert" class="tarjeta-error">No pudimos guardar tu respuesta en este dispositivo. Vuelve a intentarlo.</p>
      )} />
  );
}
