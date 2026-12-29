import { useRef, useState } from 'preact/hooks';
import type { FichaPublicada } from '../../data/contenido.ts';
import { armarCuestionario, cuantasHay } from '../../data/cuestionario.ts';
import { diaDe } from '../../data/dia.ts';
import { repasosEnMemoria } from '../../data/progreso.ts';
import { empezarCuestionario, type Desde, type Ronda } from '../../data/ronda.ts';
import { Boton } from '../Boton.tsx';
import { Dialogo } from '../Dialogo.tsx';
import '../fichas.css';
import { NumeroPreguntas } from '../NumeroPreguntas.tsx';

const SUGERIDAS = [5, 10] as const;

interface Props {
  ficha: FichaPublicada;
  desde: Desde;
  alCerrar: () => void;
  /** Se llama cuando la hoja ya salió. */
  alCrear: (ronda: Ronda) => void;
}

/** Pregunta cuántas y muestra qué va a incluir antes de crear el cuestionario. */
export function MedidaCuestionario({ ficha, desde, alCerrar, alCrear }: Props) {
  const hay = cuantasHay(ficha);
  const [n, setN] = useState(Math.min(10, hay));
  const [estado, setEstado] = useState<'ocupado' | 'fallo'>();
  const creada = useRef<Ronda | undefined>(undefined);
  const grupos = armarCuestionario(ficha, repasosEnMemoria(), diaDe(new Date()), n);
  // Primero se cierra y después se va: así Atrás vuelve a la lista y no a la hoja.
  const alSalir = (): void => {
    alCerrar();
    if (creada.current) alCrear(creada.current);
  };
  return (
    <Dialogo titulo={ficha.titulo} variante="hoja" onCerrar={alSalir}>
      {(cerrar) => {
        const crear = (): void => {
          setEstado('ocupado');
          empezarCuestionario(ficha.id, grupos.flatMap((g) => g.preguntas), desde).then((ronda) => { creada.current = ronda; cerrar(); }, () => setEstado('fallo'));
        };
        return (
          <>
            <p class="medida-pregunta">¿Cuántas preguntas quieres?</p>
            <NumeroPreguntas valor={n} disponibles={hay} alCambiar={setN} alAceptar={crear} />
            <div class="fichas" role="group" aria-label="Cantidades sugeridas">
              {SUGERIDAS.filter((c) => c < hay).map((c) => <button key={c} type="button" class="ficha" aria-pressed={n === c} onClick={() => setN(c)}>{c}</button>)}
              <button type="button" class="ficha" aria-pressed={n === hay} onClick={() => setN(hay)}>Todas, {hay}</button>
            </div>
            <div class="medida-mezcla" role="status">
              <p class="medida-pregunta">Va a incluir</p>
              <ul>{grupos.map((g) => <li key={g.nombre}><span>{g.nombre}</span><strong>{g.preguntas.length}</strong></li>)}</ul>
            </div>
            {estado === 'fallo' && <p role="alert" class="medida-error">No pudimos abrir las preguntas. Necesitas internet la primera vez que practicas cada tema.</p>}
            <Boton ocupado={estado === 'ocupado'} onClick={crear}>Crear cuestionario de {n}</Boton>
          </>
        );
      }}
    </Dialogo>
  );
}
