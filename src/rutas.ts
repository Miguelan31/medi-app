import { buscarLeccion, type FichaPublicada } from './data/contenido.ts';
import { esNivel, MATERIA, RETIRADAS, type NivelId } from './data/materias.ts';
import { buscarModulo, type ModuloId } from './data/modulos.ts';

export type Ruta =
  | { seccion: 'hoy' | 'repasar' | 'progreso' | 'buscar' | 'practica' | 'sesion' }
  | { seccion: 'temario'; nivel?: NivelId; modulo?: ModuloId }
  /** `parte` abre la lección en ese apartado; se llega desde una pregunta de Práctica. */
  | { seccion: 'leccion'; leccion: FichaPublicada; parte?: string }
  | { seccion: 'preguntas' | 'pendientes'; leccion: FichaPublicada }
  | { seccion: 'perdida' };

export function leerRuta(hash: string): Ruta {
  const [seccion = '', id, nivel, sobra] = hash.replace(/^#\/?/, '').split('/');
  if (seccion === '') return { seccion: 'hoy' };
  if (seccion === 'temario') {
    // Antes la dirección llevaba la materia: `#/temario/<materia>/<nivel>`.
    if (id && RETIRADAS.includes(id)) return { seccion };
    const pedido = id === MATERIA.id ? nivel : id;
    if (!pedido) return { seccion };
    const modulo = buscarModulo(id === MATERIA.id ? undefined : nivel)?.id;
    if (esNivel(pedido) && modulo && !sobra) return { seccion, nivel: pedido, modulo };
    if (esNivel(pedido)) return { seccion, nivel: pedido };
  }
  if (seccion === 'practica' && id === 'preguntas' && !nivel) return { seccion: 'sesion' };
  const leccion = seccion === 'leccion' ? buscarLeccion(id) : undefined;
  if (leccion && nivel === 'parte' && sobra) return { seccion: 'leccion', leccion, parte: sobra };
  if (sobra !== undefined) return { seccion: 'perdida' };
  if (leccion && !nivel) return { seccion: 'leccion', leccion };
  if (leccion && (nivel === 'preguntas' || nivel === 'pendientes')) return { seccion: nivel, leccion };
  const simple = (['hoy', 'practica', 'repasar', 'progreso', 'buscar'] as const).find((s) => s === seccion);
  return simple && !id ? { seccion: simple } : { seccion: 'perdida' };
}
