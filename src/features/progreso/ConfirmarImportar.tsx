import { useState } from 'preact/hooks';
import type { Copia } from '../../data/copia.ts';
import { Boton } from '../../ui/Boton.tsx';
import { Dialogo } from '../../ui/Dialogo.tsx';

interface Props {
  copia: Copia;
  actuales: number;
  /** Devuelve si la descarga salió bien. */
  alDescargar: () => Promise<boolean>;
  alReemplazar: () => Promise<void>;
  /** La ventana ya se cerró. */
  alCerrar: () => void;
}

const preguntas = (n: number): string => (n === 1 ? '1 pregunta practicada' : `${n} preguntas practicadas`);
const fecha = (iso: string): string => new Date(iso).toLocaleDateString('es-CO', { dateStyle: 'long' });

export function ConfirmarImportar({ copia, actuales, alDescargar, alReemplazar, alCerrar }: Props) {
  const [descarga, setDescarga] = useState<'lista' | 'fallo'>();
  const [ocupado, setOcupado] = useState(false);
  return (
    <Dialogo titulo="¿Reemplazar tu progreso?" onCerrar={alCerrar}>
      {(cerrar) => (
        <>
          <p>La copia es del {fecha(copia.creada)} y tiene {preguntas(copia.recuerdos.length)}.</p>
          <p>
            Reemplazará lo que hay en este dispositivo ({preguntas(actuales)}). Descarga antes una copia de lo actual si
            quieres poder volver atrás.
          </p>
          <p role="status" class={`copia-estado${descarga === 'fallo' ? ' copia-error' : ''}`}>
            {descarga === 'lista' && 'Copia de lo actual descargada.'}
            {descarga === 'fallo' && 'No pudimos descargar la copia de lo actual.'}
          </p>
          <div class="acciones">
            <Boton variante="secundario"
              onClick={() => void alDescargar().then((bien) => setDescarga(bien ? 'lista' : 'fallo'))}>
              Descargar copia actual
            </Boton>
            <Boton ocupado={ocupado} onClick={() => { setOcupado(true); void alReemplazar().then(cerrar); }}>
              Reemplazar progreso
            </Boton>
            <Boton variante="texto" onClick={cerrar}>Cancelar</Boton>
          </div>
        </>
      )}
    </Dialogo>
  );
}
