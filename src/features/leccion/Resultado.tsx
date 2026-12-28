import { parte } from '../../data/avance.ts';
import type { FichaPublicada } from '../../data/contenido.ts';
import type { Pregunta } from '../../data/leccion.ts';
import { buscarMateria, nombreNivel } from '../../data/materias.ts';
import { useEstudio } from '../../data/progreso.ts';
import { AvanceNivel } from '../../ui/AvanceNivel.tsx';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { ResumenPreguntas } from '../../ui/lectura/ResumenPreguntas.tsx';
import { Portada } from '../../ui/Portada.tsx';

interface Props {
  ficha: FichaPublicada;
  total: number;
  pendientes: Pregunta[];
  completada: boolean;
  alRepetir: () => void;
}

export function Resultado({ ficha, total, pendientes, completada, alRepetir }: Props) {
  const estudio = useEstudio();
  const materia = buscarMateria(ficha.materia);
  if (!estudio || !materia) return null;
  const cuenta = estudio.completadas(ficha.materia, ficha.nivel);
  const antes = parte({ ...cuenta, hechas: cuenta.hechas - 1 });
  const alTomo = enlaces.materia(ficha.materia, ficha.nivel);
  const repetir = pendientes.length === 1 ? 'Repetir la pendiente' : `Repetir las ${pendientes.length} pendientes`;
  return (
    <ResumenPreguntas total={total} pendientes={pendientes}
      portada={<Portada materia={materia} avance={parte(cuenta)} desde={completada ? antes : undefined} />}
      avance={<>{completada && <p>Lección completada.</p>}<AvanceNivel completadas={cuenta} nivel={nombreNivel(ficha.nivel)} /></>}
      acciones={pendientes.length ? (
        <><Boton onClick={alRepetir}>{repetir}</Boton><Boton variante="secundario" href={alTomo}>Volver al tomo</Boton></>
      ) : (
        <><Boton href={alTomo}>Volver al tomo</Boton><Boton variante="secundario" onClick={alRepetir}>Repetir todas</Boton></>
      )} />
  );
}
