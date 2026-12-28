import { Boton } from '../../ui/Boton.tsx';
import { EstadoVacio } from '../../ui/EstadoVacio.tsx';

/** Lo que se ve mientras la lección no está: cargando o sin poder abrirse. */
export const SinLeccion = ({ error, reintentar }: { error: boolean; reintentar: () => void }) =>
  error ? (
    <EstadoVacio titulo="No pudimos abrir la lección" accion={<Boton onClick={reintentar}>Reintentar</Boton>}>
      Necesitas internet la primera vez que abres cada lección. Después queda guardada en este dispositivo.
    </EstadoVacio>
  ) : (
    <p role="status" class="secundario">Abriendo la lección…</p>
  );
