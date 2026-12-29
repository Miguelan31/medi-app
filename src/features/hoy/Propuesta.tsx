import type { Estudio } from '../../data/progreso.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';

/** Una sola propuesta y un solo botón, según lo que toca ahora. */
export function Propuesta({ hoy }: { hoy: Estudio['hoy'] }) {
  switch (hoy.estado) {
    case 'continuar':
    case 'empezar': return (
      <>
        <h2>{hoy.leccion.titulo}</h2>
        <p class="secundario">{hoy.estado === 'empezar' && 'Siguiente lección. '}Lección {hoy.leccion.orden}, {hoy.leccion.publicada.minutos} min.</p>
        <Boton href={enlaces.leccion(hoy.leccion.id)}>
          {hoy.estado === 'continuar' ? 'Continuar lección' : 'Empezar lección'}
        </Boton>
      </>
    );
    case 'repasar': return (
      <>
        <h2>{hoy.repasos === 1 ? '1 repaso' : `${hoy.repasos} repasos`}</h2>
        <p class="secundario">Unos {hoy.minutos === 1 ? '1 minuto' : `${hoy.minutos} minutos`}. Son preguntas que ya respondiste y hoy te toca recordar.</p>
        <Boton href={enlaces.repaso}>Empezar a repasar</Boton>
      </>
    );
    case 'al-dia': return (
      <>
        <h2>Estás al día</h2>
        <p class="secundario">Completaste todos los temas disponibles y no hay repasos para hoy.</p>
        <Boton href={enlaces.practica}>Practicar un tema</Boton>
      </>
    );
    case 'sin-lecciones': return (
      <>
        <h2>Conoce el temario</h2>
        <p class="secundario">
          Las lecciones se publicarán cuando sus fuentes estén verificadas. Mientras llegan, recorre sus tres
          niveles.
        </p>
        <Boton href={enlaces.temario}>Abrir el temario</Boton>
      </>
    );
  }
}
