import { useEffect, useRef, useState } from 'preact/hooks';
import { parte } from '../../data/avance.ts';
import type { FichaPublicada } from '../../data/contenido.ts';
import { nombreNivel } from '../../data/materias.ts';
import { useEstudio } from '../../data/progreso.ts';
import { AvanceNivel } from '../../ui/AvanceNivel.tsx';
import { Portada } from '../../ui/Portada.tsx';
import type { Completado } from './usePuntoLectura.ts';
import './tema-completado.css';

/** Aviso con la portada de su nivel. El dorado avanza una vez, cuando ya se ve. */
function Celebracion({ ficha }: { ficha: FichaPublicada }) {
  const cuenta = useEstudio()?.completadas(ficha.nivel);
  if (!cuenta) return null;
  return (
    <>
      <Portada nivel={ficha.nivel} avance={parte(cuenta)} desde={parte({ ...cuenta, hechas: cuenta.hechas - 1 })} rotulo={false} />
      <div><p class="tema-completado-titulo">Tema completado</p><p><AvanceNivel completadas={cuenta} nivel={nombreNivel(ficha.nivel)} /></p></div>
    </>
  );
}

/**
 * Cierre del texto. Mientras se lee por primera vez solo guarda su sitio, para que al aparecer no mueva nada.
 * `consulta`: abierta desde Práctica no se completa, así que no hace falta el sitio.
 */
export function TemaCompletado({ ficha, completado, consulta }: { ficha: FichaPublicada; completado: Completado; consulta: boolean }) {
  const sitio = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (completado !== 'ahora' || !sitio.current) return;
    const vigia = new IntersectionObserver((vistas) => {
      if (!vistas.some((v) => v.isIntersecting)) return;
      vigia.disconnect();
      setVisible(true);
    }, { threshold: 0.9 });
    vigia.observe(sitio.current);
    return () => vigia.disconnect();
  }, [completado]);
  if (completado === 'antes') return <p class="tema-completado-linea">Tema completado</p>;
  if (consulta) return null;
  return <div ref={sitio} class="tema-completado" role="status">{visible && <Celebracion ficha={ficha} />}</div>;
}
