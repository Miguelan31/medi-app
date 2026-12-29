import { parte } from '../../data/avance.ts';
import { temario, type FichaPublicada } from '../../data/contenido.ts';
import { siguienteDe } from '../../data/orden.ts';
import type { Pregunta } from '../../data/leccion.ts';
import { nombreNivel } from '../../data/materias.ts';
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
  if (!estudio) return null;
  const cuenta = estudio.completadas(ficha.nivel);
  const antes = parte({ ...cuenta, hechas: cuenta.hechas - 1 });
  const alTemario = enlaces.nivel(ficha.nivel);
  const siguiente = siguienteDe(temario, ficha.id);
  const repetir = pendientes.length === 1 ? 'Repetir la pendiente' : `Repetir las ${pendientes.length} pendientes`;
  return (
    <ResumenPreguntas total={total} pendientes={pendientes}
      portada={<Portada nivel={ficha.nivel} avance={parte(cuenta)} desde={completada ? antes : undefined} />}
      avance={<>{completada && <p>Lección completada.</p>}<AvanceNivel completadas={cuenta} nivel={nombreNivel(ficha.nivel)} /></>}
      siguiente={siguiente?.titulo}
      acciones={pendientes.length ? (
        <><Boton onClick={alRepetir}>{repetir}</Boton>{siguiente && <Boton variante="secundario" href={enlaces.leccion(siguiente.id)}>Siguiente lección</Boton>}<Boton variante="secundario" href={alTemario}>Volver al temario</Boton></>
      ) : (
        <>{siguiente && <Boton href={enlaces.leccion(siguiente.id)}>Siguiente lección</Boton>}<Boton variante={siguiente ? 'secundario' : 'principal'} href={alTemario}>Volver al temario</Boton><Boton variante="secundario" onClick={alRepetir}>Repetir todas</Boton></>
      )} />
  );
}
