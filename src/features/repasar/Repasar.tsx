import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { EstadoVacio } from '../../ui/EstadoVacio.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import './repasar.css';

export const Repasar = () => (
  <div class="pila repasar">
    <TituloPagina>Repasar</TituloPagina>
    <div class="panel"><EstadoVacio titulo="No tienes nada pendiente"
      accion={<Boton href={enlaces.temario}>Abrir el temario</Boton>}>
      Cuando estudies una lección, sus preguntas volverán aquí antes de que las olvides. Responderlas de memoria es lo
      que estampa el dorado en cada tomo.
    </EstadoVacio></div>
  </div>
);
