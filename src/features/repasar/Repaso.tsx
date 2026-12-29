import { useCallback, useEffect, useState } from 'preact/hooks';
import { prepararRonda, rondaActual, type Ronda } from '../../data/ronda.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { EstadoVacio } from '../../ui/EstadoVacio.tsx';
import { useTinte } from '../../ui/flotante.ts';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { Turnos } from './Turnos.tsx';
import './repasar.css';

type Estado = Ronda | 'cargando' | 'error' | 'nada';

/** Los repasos de hoy. Al ir a la lección y volver, sigue en la misma pregunta. */
export function Repaso() {
  const [estado, setEstado] = useState<Estado>(() => rondaActual() ?? 'cargando');
  const [intento, setIntento] = useState(0);
  useTinte('solido');
  useEffect(() => {
    let activo = true;
    prepararRonda().then((r) => activo && setEstado(r ?? 'nada'), () => activo && setEstado('error'));
    return () => void (activo = false);
  }, [intento]);
  const reintentar = useCallback(() => { setEstado('cargando'); setIntento((n) => n + 1); }, []);
  const contenido = () => {
    if (estado === 'cargando') return <p role="status" class="secundario">Abriendo tus repasos…</p>;
    if (estado === 'error') return (
      <EstadoVacio titulo="No pudimos abrir tus repasos" accion={<Boton onClick={reintentar}>Reintentar</Boton>}>
        Necesitas internet la primera vez que se abren las preguntas de cada tema en este dispositivo.
      </EstadoVacio>
    );
    if (estado === 'nada') return (
      <EstadoVacio titulo="No hay repasos para hoy" accion={<Boton href={enlaces.hoy}>Ir a Hoy</Boton>}>
        Cada pregunta vuelve el día que le toca, según cómo la respondiste.
      </EstadoVacio>
    );
    return <Turnos key={estado.numero} inicial={estado} alRepetir={setEstado} />;
  };
  return <div class="pila sesion"><div class="solo-lector"><TituloPagina>{typeof estado === 'object' && estado.tema ? 'Tu cuestionario' : 'Tus repasos'}</TituloPagina></div>{contenido()}</div>;
}
