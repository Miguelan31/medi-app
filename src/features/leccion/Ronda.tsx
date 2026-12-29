import { useState } from 'preact/hooks';
import type { FichaPublicada } from '../../data/contenido.ts';
import type { Leccion, Pregunta } from '../../data/leccion.ts';
import { guardarRespuesta } from '../../data/progreso.ts';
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

  const valorar = async (recordada: boolean): Promise<void> => {
    if (!pregunta || guardando) return;
    setGuardando(true);
    try {
      await guardarRespuesta(ficha.id, pregunta.id, recordada);
      setFallo(false);
      suavizar(() => {
        if (!recordada) setPendientes([...pendientes, pregunta]);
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
      alValorar={(r) => void valorar(r)}
      aviso={fallo && (
        <p role="alert" class="tarjeta-error">No pudimos guardar tu respuesta en este dispositivo. Vuelve a intentarlo.</p>
      )} />
  );
}
