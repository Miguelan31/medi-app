import { useLayoutEffect, useState } from 'preact/hooks';
import { useEstudio } from '../../data/progreso.ts';
import { dejarCuestionario } from '../../data/ronda.ts';
import { useTinte } from '../../ui/flotante.ts';
import { Pestanas } from '../../ui/Pestanas.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { suavizar } from '../../ui/transicion.ts';
import { Memoria } from './Memoria.tsx';
import { Semana } from './Semana.tsx';
import { Temas } from './Temas.tsx';
import './progreso.css';

const VISTAS = [{ id: 'semana', nombre: 'Semana' }, { id: 'memoria', nombre: 'Memoria' }, { id: 'temas', nombre: 'Temas' }] as const;
type Vista = (typeof VISTAS)[number]['id'];

/** Se recuerda mientras la app siga abierta: al volver de un cuestionario se cae en la misma pestaña. */
let ultima: Vista = 'semana';

/** Cuánto se estudió, qué se recuerda y qué se completó. */
export function Progreso() {
  const estudio = useEstudio();
  const [vista, setVista] = useState(ultima);
  useTinte('progreso');
  useLayoutEffect(dejarCuestionario, []);
  const cambiar = (v: Vista): void => suavizar(() => setVista((ultima = v)));
  return (
    <div class="progreso">
      <TituloPagina>Progreso</TituloPagina>
      <Pestanas id="progreso-vista" etiqueta="Qué ver" opciones={VISTAS} activa={vista} alElegir={cambiar} />
      <div id="progreso-vista-panel" role="tabpanel" aria-labelledby={`progreso-vista-${vista}`}>
        {estudio && (vista === 'semana' ? <Semana semana={estudio.semana} /> : vista === 'memoria' ? <Memoria repasos={estudio.repasos} /> : <Temas estudio={estudio} />)}
      </div>
    </div>
  );
}
