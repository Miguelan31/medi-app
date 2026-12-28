import { useEffect, useState } from 'preact/hooks';
import { buscarLeccion, type FichaPublicada } from './data/contenido.ts';
import { buscarMateria, esNivel, type Materia, type NivelId } from './data/materias.ts';

export type Ruta =
  | { seccion: 'hoy' | 'temario' | 'repasar' | 'progreso' | 'buscar' }
  | { seccion: 'materia'; materia: Materia; nivel: NivelId | undefined }
  | { seccion: 'leccion' | 'preguntas' | 'pendientes'; leccion: FichaPublicada }
  | { seccion: 'perdida' };

export function leerRuta(hash: string): Ruta {
  const [seccion = '', id, nivel, sobra] = hash.replace(/^#\/?/, '').split('/');
  if (seccion === '') return { seccion: 'hoy' };
  if (seccion === 'temario' && id && sobra === undefined) {
    const materia = buscarMateria(id);
    if (materia && (!nivel || esNivel(nivel))) {
      return { seccion: 'materia', materia, nivel: esNivel(nivel) ? nivel : undefined };
    }
  }
  const leccion = seccion === 'leccion' && sobra === undefined ? buscarLeccion(id) : undefined;
  if (leccion && !nivel) return { seccion: 'leccion', leccion };
  if (leccion && (nivel === 'preguntas' || nivel === 'pendientes')) return { seccion: nivel, leccion };
  const simple = (['hoy', 'temario', 'repasar', 'progreso', 'buscar'] as const).find((s) => s === seccion);
  return simple && !id ? { seccion: simple } : { seccion: 'perdida' };
}

export function useRuta(): Ruta {
  const [ruta, setRuta] = useState(() => leerRuta(location.hash));
  useEffect(() => {
    const alCambiar = (): void => setRuta(leerRuta(location.hash));
    addEventListener('hashchange', alCambiar);
    return () => removeEventListener('hashchange', alCambiar);
  }, []);
  return ruta;
}
