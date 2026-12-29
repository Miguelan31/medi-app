import { useState } from 'preact/hooks';
import type { ResumenPractica } from '../../data/practica.ts';
import { empezarSesion } from '../../data/sesion.ts';
import { Boton } from '../../ui/Boton.tsx';
import { Dialogo } from '../../ui/Dialogo.tsx';
import { enlaces } from '../../ui/enlaces.ts';

type Tema = ResumenPractica['falladas'][number];

/** Las que se fallaron en Práctica, por tema. Salen de aquí al acertarlas. */
export function Falladas({ falladas, aMedias }: { falladas: Tema[]; aMedias: boolean }) {
  const [duda, setDuda] = useState<Tema>();
  /** Lo que se hará cuando la ventana termine de cerrarse. */
  const [despues, setDespues] = useState<() => void>();
  const [ocupado, setOcupado] = useState(false);
  const [fallo, setFallo] = useState(false);

  const empezar = async ({ ficha, preguntas }: Tema): Promise<void> => {
    setOcupado(true);
    try {
      await empezarSesion(preguntas.map((pregunta) => ({ leccion: ficha.id, pregunta })));
      location.hash = enlaces.sesion;
    } catch {
      setFallo(true);
      setOcupado(false);
    }
  };
  return (
    <section class="repasar-grupo" aria-labelledby="falladas-practica">
      <h2 id="falladas-practica">Falladas en Práctica</h2>
      <ul class="panel lista">
        {falladas.map((t) => (
          <li key={t.ficha.id} class="repasar-fallada">
            <p><strong>{t.ficha.titulo}</strong><span class="secundario">{t.preguntas.length === 1 ? '1 pregunta' : `${t.preguntas.length} preguntas`}</span></p>
            <Boton variante="secundario" ocupado={ocupado} onClick={() => (aMedias ? setDuda(t) : void empezar(t))}>
              Practicar<span class="solo-lector"> las falladas de {t.ficha.titulo}</span>
            </Boton>
          </li>
        ))}
      </ul>
      {fallo && <p role="alert" class="repasar-error">No pudimos abrir las preguntas. Necesitas internet la primera vez que practicas cada tema.</p>}
      {duda && (
        <Dialogo titulo="Tienes una práctica a medias" onCerrar={() => { setDuda(undefined); despues?.(); setDespues(undefined); }}>
          {(cerrar) => (
            <>
              <p>Si empiezas con estas preguntas, la otra se descarta. Lo que ya respondiste sigue contando.</p>
              <div class="acciones">
                <Boton onClick={() => { setDespues(() => () => { location.hash = enlaces.sesion; }); cerrar(); }}>Continuar la que tenía</Boton>
                <Boton variante="secundario" onClick={() => { setDespues(() => () => void empezar(duda)); cerrar(); }}>Empezar con estas</Boton>
                <Boton variante="texto" onClick={cerrar}>Cancelar</Boton>
              </div>
            </>
          )}
        </Dialogo>
      )}
    </section>
  );
}
