import { useState } from 'preact/hooks';
import { Boton } from '../../ui/Boton.tsx';
import { Dialogo } from '../../ui/Dialogo.tsx';
import { NumeroPreguntas } from '../../ui/NumeroPreguntas.tsx';

interface Props {
  inicial: number;
  disponibles: number;
  alUsar: (cantidad: number) => void;
  alCerrar: () => void;
}

/** Hoja para elegir cualquier cantidad entre 1 y las disponibles. */
export function Personalizar({ inicial, disponibles, alUsar, alCerrar }: Props) {
  const [n, setN] = useState(inicial);
  return (
    <Dialogo titulo="¿Cuántas preguntas?" variante="hoja" onCerrar={alCerrar}>
      {(cerrar) => {
        const usar = (): void => { alUsar(n); cerrar(); };
        return (
          <>
            <p class="secundario">{disponibles === 1 ? 'Hay 1 disponible.' : `Hay ${disponibles} disponibles con lo que elegiste.`}</p>
            <NumeroPreguntas valor={n} disponibles={disponibles} alCambiar={setN} alAceptar={usar} />
            <Boton onClick={usar}>{n === 1 ? 'Usar 1 pregunta' : `Usar ${n} preguntas`}</Boton>
            <Boton variante="texto" onClick={cerrar}>Cancelar</Boton>
          </>
        );
      }}
    </Dialogo>
  );
}
