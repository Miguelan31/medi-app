import { useEffect, useState } from 'preact/hooks';
import { buscarLeccion, type FichaPublicada } from './data/contenido.ts';
import { esNivel, MATERIA, RETIRADAS, type NivelId } from './data/materias.ts';

export type Ruta =
  | { seccion: 'hoy' | 'repasar' | 'progreso' | 'buscar' }
  | { seccion: 'temario'; nivel?: NivelId }
  | { seccion: 'leccion' | 'preguntas' | 'pendientes'; leccion: FichaPublicada }
  | { seccion: 'perdida' };

export function leerRuta(hash: string): Ruta {
  const [seccion = '', id, nivel, sobra] = hash.replace(/^#\/?/, '').split('/');
  if (seccion === '') return { seccion: 'hoy' };
  if (seccion === 'temario') {
    // Antes la dirección llevaba la materia: `#/temario/<materia>/<nivel>`.
    if (id && RETIRADAS.includes(id)) return { seccion };
    const pedido = id === MATERIA.id ? nivel : id;
    if (!pedido) return { seccion };
    if (esNivel(pedido)) return { seccion, nivel: pedido };
  }
  const leccion = seccion === 'leccion' && sobra === undefined ? buscarLeccion(id) : undefined;
  if (leccion && !nivel) return { seccion: 'leccion', leccion };
  if (leccion && (nivel === 'preguntas' || nivel === 'pendientes')) return { seccion: nivel, leccion };
  const simple = (['hoy', 'repasar', 'progreso', 'buscar'] as const).find((s) => s === seccion);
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
