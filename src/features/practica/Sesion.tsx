import { useSesion } from '../../data/sesion.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { EstadoVacio } from '../../ui/EstadoVacio.tsx';
import { useTinte } from '../../ui/flotante.ts';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { Recorrido } from './Recorrido.tsx';
import './practica.css';

/** La práctica en curso o su resultado. */
export function Sesion() {
  const estado = useSesion();
  useTinte('solido');
  const contenido = () => {
    switch (estado.fase) {
      case 'lista': return <Recorrido inicial={estado.sesion} bancos={estado.bancos} />;
      case 'cargando': return <p role="status" class="secundario">Abriendo la práctica…</p>;
      case 'error': return (
        <EstadoVacio titulo="No pudimos abrir la práctica" accion={<Boton onClick={estado.reintentar}>Reintentar</Boton>}>
          Necesitas internet la primera vez que practicas cada tema. Después queda guardado en este dispositivo.
        </EstadoVacio>
      );
      case 'ninguna': return (
        <EstadoVacio titulo="No hay ninguna práctica en curso" accion={<Boton href={enlaces.practica}>Elegir temas</Boton>}>
          Elige los temas y cuántas preguntas quieres responder.
        </EstadoVacio>
      );
    }
  };
  return <div class="pila sesion"><div class="solo-lector"><TituloPagina>Tu práctica</TituloPagina></div>{contenido()}</div>;
}
