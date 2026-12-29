import { parte } from '../../data/avance.ts';
import type { NivelId } from '../../data/materias.ts';
import type { Estudio } from '../../data/progreso.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { Portada } from '../../ui/Portada.tsx';
import { detalleDe } from './detalle.ts';

const SIN_TEMA = {
  completo: { titulo: 'Leíste todos los temas', texto: 'Puedes repasarlos cuando quieras.' },
  'al-dia': { titulo: 'Leíste todo lo publicado', texto: 'Los próximos temas aparecerán aquí.' },
  vacio: { titulo: 'Este nivel se está preparando', texto: 'Sus temas aparecerán aquí a medida que se publiquen.' },
};

/** El tomo del nivel elegido y, al lado, por dónde seguir en él. */
export function Seguir({ nivel, estudio }: { nivel: NivelId; estudio: Estudio }) {
  const sigue = estudio.seguir(nivel);
  return (
    <section class="seguir" aria-label="Por dónde seguir">
      <Portada nivel={nivel} avance={parte(estudio.completadas(nivel))} />
      {'leccion' in sigue ? (
        <div>
          <p class="seguir-aviso">{sigue.estado === 'continuar' ? 'Sigue donde vas' : 'Empieza por aquí'}</p>
          <h2>{sigue.leccion.titulo}</h2>
          <p class="secundario">{detalleDe(sigue.leccion, estudio)}</p>
          <Boton href={enlaces.leccion(sigue.leccion.id)}>{sigue.estado === 'continuar' ? 'Seguir leyendo' : 'Empezar'}</Boton>
        </div>
      ) : (
        <div><h2>{SIN_TEMA[sigue.estado].titulo}</h2><p class="secundario">{SIN_TEMA[sigue.estado].texto}</p></div>
      )}
    </section>
  );
}
