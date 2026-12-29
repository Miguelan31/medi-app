import { useState } from 'preact/hooks';
import { guardarIntento, guardarValoracion, plazosDe } from '../../data/progreso.ts';
import { avanzar, guardarRonda, type Ronda } from '../../data/ronda.ts';
import type { Nota } from '../../data/repaso.ts';
import { enlaces } from '../../ui/enlaces.ts';
import { TarjetaPregunta } from '../../ui/lectura/TarjetaPregunta.tsx';
import { AvancePreguntas } from '../../ui/pregunta/AvancePreguntas.tsx';
import { PreguntaDePractica } from '../../ui/pregunta/PreguntaPractica.tsx';
import { suavizar } from '../../ui/transicion.ts';
import { Fin } from './Fin.tsx';

/** Una pregunta tras otra. Cada respuesta se guarda al darla, salvo la vuelta final de las falladas. */
export function Turnos({ inicial, alRepetir }: { inicial: Ronda; alRepetir: (otra: Ronda) => void }) {
  const [ronda, setRonda] = useState(inicial);
  const [fallo, setFallo] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const enfocar = ronda !== inicial;

  const pasar = (nueva: Ronda): void => {
    guardarRonda(nueva);
    suavizar(() => { setRonda(nueva); setFallo(false); setOcupado(false); });
  };
  /** Guarda antes de cambiar la pantalla: si falla, la respuesta se puede repetir. */
  const guardar = async (accion: () => Promise<void>, nueva: Ronda): Promise<void> => {
    if (ocupado) return;
    setOcupado(true);
    try {
      if (ronda.fase === 'repasar') await accion();
      pasar(nueva);
    } catch {
      setFallo(true);
      setOcupado(false);
    }
  };

  const turno = ronda.turnos[ronda.posicion];
  if (ronda.fase === 'fin' || !turno) return <Fin ronda={ronda} enfocar={enfocar} alRepetir={alRepetir} />;

  const practicar = ronda.fase === 'practicar';
  const ultima = ronda.posicion + 1 === ronda.turnos.length;
  const aviso = fallo && <p role="alert" class="repasar-error">No pudimos guardar tu respuesta en este dispositivo. Vuelve a intentarlo.</p>;
  const clave = `${ronda.fase}-${ronda.posicion}`;
  const enlace = turno.pregunta.seccion && enlaces.parte(turno.leccion, turno.pregunta.seccion, 'repaso');

  const pregunta = () => {
    if (turno.tipo === 'memoria') return (
      <TarjetaPregunta key={clave} pregunta={turno.pregunta} posicion={turno.titulo} fuentes={turno.fuentes} enlace={enlace || undefined}
        revelada={ronda.revelada} alRevelar={() => pasar({ ...ronda, revelada: true })}
        plazos={practicar || !ronda.revelada ? undefined : plazosDe(turno.leccion, turno.pregunta.id)}
        alValorar={(nota: Nota) => void guardar(() => guardarValoracion(turno.leccion, turno.pregunta.id, nota), avanzar(ronda, nota === 1))}
        alSeguir={() => pasar(avanzar(ronda, false))} enfocar={enfocar} aviso={aviso} />
    );
    const acertada = (opcion: string | undefined): boolean => turno.pregunta.opciones.some((o) => o.id === opcion && o.correcta === true);
    return (
      <PreguntaDePractica key={clave} pregunta={turno.pregunta} banco={turno.banco} tema={turno.titulo} orden={turno.orden} elegida={ronda.elegida}
        seguir={ultima && (practicar || (!ronda.falladas.length && acertada(ronda.elegida))) ? 'Ver el resultado' : 'Siguiente pregunta'}
        enlace={enlace || ''} enfocar={enfocar} aviso={aviso}
        alComprobar={(o) => void guardar(() => guardarIntento({ leccion: turno.leccion, pregunta: turno.pregunta.id, version: turno.version, acertada: acertada(o) }), { ...ronda, elegida: o })}
        alSeguir={() => pasar(avanzar(ronda, !acertada(ronda.elegida)))} />
    );
  };
  return (
    <>
      <AvancePreguntas texto={practicar ? 'Las falladas, una vez más:' : ronda.tema ? 'Pregunta' : 'Repaso'} numero={ronda.posicion + 1} total={ronda.turnos.length} salir={enlaces[ronda.desde]} />
      {practicar && <p class="secundario">Solo para practicar: no cambia cuándo vuelven.</p>}
      {pregunta()}
    </>
  );
}
