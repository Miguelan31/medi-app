import { useState } from 'preact/hooks';
import { parte } from '../../data/avance.ts';
import type { FichaPublicada } from '../../data/contenido.ts';
import { nombreNivel } from '../../data/materias.ts';
import { useEstudio } from '../../data/progreso.ts';
import { AvanceNivel } from '../../ui/AvanceNivel.tsx';
import { Portada } from '../../ui/Portada.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { porCelebrar } from './useAvance.ts';
import './tema-completado.css';

/** La portada de su nivel. Recién completado, el dorado avanza una vez. */
export function TemaCompletado({ ficha }: { ficha: FichaPublicada }) {
  const cuenta = useEstudio()?.completadas(ficha.nivel);
  const [recien] = useState(() => porCelebrar(ficha.id));
  return (
    <div class="tema-completado">
      {cuenta && <Portada nivel={ficha.nivel} avance={parte(cuenta)} {...(recien && { desde: parte({ ...cuenta, hechas: cuenta.hechas - 1 }) })} rotulo={false} />}
      <TituloPagina>Tema completado</TituloPagina>
      {cuenta && <p><AvanceNivel completadas={cuenta} nivel={nombreNivel(ficha.nivel)} /></p>}
    </div>
  );
}
