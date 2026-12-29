import { useLayoutEffect } from 'preact/hooks';
import type { Agenda } from '../../data/agenda.ts';
import { diaDe, diasEntre, fechaDe } from '../../data/dia.ts';
import { useEstudio } from '../../data/progreso.ts';
import { dejarCuestionario } from '../../data/ronda.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { TemasMemoria } from '../../ui/memoria/TemasMemoria.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import './repasar.css';

function cuandoSigue({ proximo, dias }: Agenda): string {
  if (!proximo) return 'Cuando respondas preguntas, volverán aquí el día que les toque.';
  const faltan = diasEntre(diaDe(new Date()), proximo);
  if (faltan <= 1) return dias[1] === 1 ? 'Mañana te toca 1.' : `Mañana te tocan ${dias[1]}.`;
  if (faltan < 7) return `Tu próximo repaso es el ${fechaDe(proximo).toLocaleDateString('es-CO', { weekday: 'long', timeZone: 'UTC' })}.`;
  return `Tu próximo repaso es en ${faltan} días.`;
}

function Hoy({ repasos }: { repasos: Agenda }) {
  const { cola, minutos, dias } = repasos;
  if (!cola.length) {
    return (
      <div class="repasar-hoy">
        <TituloPagina>Repasar</TituloPagina>
        <p class="repasar-nada">Hoy no te toca nada</p>
        <p class="secundario">{cuandoSigue(repasos)}</p>
        <Boton variante="secundario" href={enlaces.practica}>Practicar un tema</Boton>
      </div>
    );
  }
  return (
    <div class="repasar-hoy">
      <TituloPagina>Para hoy</TituloPagina>
      <p class="repasar-numero">{cola.length}</p>
      <p>{cola.length === 1 ? 'repaso' : 'repasos'}, {minutos === 1 ? 'cerca de 1 minuto' : `unos ${minutos} minutos`}</p>
      <Boton href={enlaces.repaso}>Empezar</Boton>
      <p class="secundario repasar-luego">Mañana {dias[1]} · Esta semana {dias.reduce((a, b) => a + b, 0)}</p>
    </div>
  );
}

/** Cuántos repasos tocan hoy y cómo va cada tema. */
export function Repasar() {
  const estudio = useEstudio();
  useLayoutEffect(dejarCuestionario, []);
  if (!estudio) return <TituloPagina>Repasar</TituloPagina>;
  const { temas } = estudio.repasos;
  return (
    <div class={temas.length ? 'repasar repasar-temas' : 'repasar'}>
      <Hoy repasos={estudio.repasos} />
      {temas.length > 0 && <section aria-labelledby="repasar-temas"><h2 id="repasar-temas">Tus temas</h2><TemasMemoria temas={temas} desde="repasar" /></section>}
    </div>
  );
}
