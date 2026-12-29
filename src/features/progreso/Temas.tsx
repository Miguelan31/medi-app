import { diaDe, diasEntre, fechaDe, sumarDias, type Dia } from '../../data/dia.ts';
import { nombreModulo } from '../../data/modulos.ts';
import type { Estudio } from '../../data/progreso.ts';

const corta = (dia: Dia): string => fechaDe(dia).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', timeZone: 'UTC' }).replace(' de ', ' ').replace('.', '');

/** Con más puntos que estos se tocarían: queda solo la línea. */
const PUNTOS = 20;

/** Una línea que sube un escalón el día en que se completa cada tema. */
function Escalera({ logros }: Pick<Estudio, 'logros'>) {
  const hoy = diaDe(new Date());
  const primero = logros[0]?.dia ?? hoy;
  // Al menos una semana, y un día antes del primero para que se vea subir desde cero.
  const inicio = [sumarDias(primero, -1), sumarDias(hoy, -7)].sort()[0] as Dia;
  const x = (dia: Dia): number => (Math.min(diasEntre(inicio, dia), diasEntre(inicio, hoy)) / diasEntre(inicio, hoy)) * 100;
  const y = (n: number): number => 100 - (n / logros.length) * 100;
  const linea = `M0 100${logros.map((l, i) => `H${x(l.dia)}V${y(i + 1)}`).join('')}H100`;
  return (
    <figure class="escalera">
      <div class="escalera-plano" role="img" aria-label={`Temas completados: ${logros.map((l, i) => `${corta(l.dia)}, ${i + 1}`).join('; ')}`}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={linea} vector-effect="non-scaling-stroke" /></svg>
        {logros.length <= PUNTOS && logros.map((l, i) => <i key={l.ficha.id} style={{ left: `${x(l.dia)}%`, top: `${y(i + 1)}%` }} />)}
        <strong aria-hidden="true">{logros.length}</strong>
      </div>
      <figcaption class="secundario"><span>{corta(inicio)}</span><span>hoy</span></figcaption>
    </figure>
  );
}

export function Temas({ estudio: { logros, completadas, modulos, nivel } }: { estudio: Estudio }) {
  const { hechas, total } = completadas(nivel);
  return (
    <div class="progreso-vista">
      <div>
        <h2>{hechas ? `Ya completaste ${hechas} ${hechas === 1 ? 'tema' : 'temas'} de ${total}` : 'Aún no completas ningún tema'}</h2>
        {logros.length > 0 ? <Escalera logros={logros} /> : <p class="secundario">Un tema se completa al leerlo hasta el 100 %.</p>}
      </div>
      <dl class="progreso-datos">
        {modulos.map(({ modulo, completadas: c }) => <div key={modulo}><dt>{nombreModulo(modulo)}</dt><dd>{c.hechas} de {c.total}</dd></div>)}
      </dl>
    </div>
  );
}
