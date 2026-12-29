import { useState } from 'preact/hooks';
import type { Agenda } from '../../data/agenda.ts';
import { diaDe, diasEntre, type Dia } from '../../data/dia.ts';
import { FRASES, ORDEN_FRASES, type Frase } from '../../data/dominio.ts';
import type { Desde } from '../../data/ronda.ts';
import { Desplegable } from '../Desplegable.tsx';
import { enlaces } from '../enlaces.ts';
import { MedidaCuestionario } from './MedidaCuestionario.tsx';
import './memoria.css';

export const EtiquetaFrase = ({ frase }: { frase: Frase }) => <span class="frase" data-frase={frase}>{FRASES[frase].texto}</span>;

function hace(dia: Dia): string {
  const dias = Math.max(0, diasEntre(dia, diaDe(new Date())));
  return dias === 0 ? 'hoy' : dias === 1 ? 'ayer' : `hace ${dias} días`;
}

/** Cómo va cada tema respondido. Al tocar uno se arma un cuestionario a medida. */
export function TemasMemoria({ temas, desde }: Pick<Agenda, 'temas'> & { desde: Desde }) {
  const [elegido, setElegido] = useState<Agenda['temas'][number]>();
  return (
    <>
      <p class="secundario memoria-ayuda">Toca uno para crear un cuestionario a tu medida.</p>
      <ul>
        {temas.map((t) => (
          <li key={t.ficha.id}>
            <button type="button" class="memoria-tema" aria-haspopup="dialog" onClick={() => setElegido(t)}>
              <span><strong>{t.ficha.titulo}</strong><span class="secundario">Acertaste {t.recuerda.hechas} de {t.recuerda.total}, {hace(t.ultimo)}</span></span>
              <EtiquetaFrase frase={t.frase} />
            </button>
          </li>
        ))}
      </ul>
      <Desplegable clase="memoria-frases" titulo="¿Qué significa cada frase?">
        <dl>
          {ORDEN_FRASES.toReversed().map((f) => <div key={f}><dt><EtiquetaFrase frase={f} /></dt><dd>{FRASES[f].explica}</dd></div>)}
        </dl>
      </Desplegable>
      {elegido && <MedidaCuestionario ficha={elegido.ficha} desde={desde} alCerrar={() => setElegido(undefined)} alCrear={() => void (location.hash = enlaces.repaso)} />}
    </>
  );
}
