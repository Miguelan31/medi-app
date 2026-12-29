import { buscarLeccion, type FichaPublicada } from './data/contenido.ts';
import { esNivel, MATERIA, RETIRADAS, type NivelId } from './data/materias.ts';
import { buscarModulo, type ModuloId } from './data/modulos.ts';

export type Origen = 'practica' | 'repaso' | 'preguntas';

/** Dónde se abre una lección. `consulta` va a un apartado o subtítulo desde una pregunta, y se vuelve a ella. */
export type Lugar =
  | { en: 'portada' | 'fin' }
  | { en: 'parte'; parte: string }
  | { en: 'consulta'; parte: string; desde: Origen };

export type Ruta =
  | { seccion: 'hoy' | 'repasar' | 'progreso' | 'ajustes' | 'buscar' | 'practica' | 'sesion' | 'repaso' }
  | { seccion: 'temario'; nivel?: NivelId; modulo?: ModuloId }
  | { seccion: 'leccion'; leccion: FichaPublicada; lugar: Lugar }
  | { seccion: 'preguntas'; leccion: FichaPublicada }
  | { seccion: 'perdida' };

export function leerRuta(hash: string): Ruta {
  const [seccion = '', id, nivel, sobra, desde] = hash.replace(/^#\/?/, '').split('/');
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
  if (seccion === 'repasar' && id === 'preguntas' && !nivel) return { seccion: 'repaso' };
  const leccion = seccion === 'leccion' ? buscarLeccion(id) : undefined;
  if (leccion && nivel === 'parte' && sobra) {
    return { seccion: 'leccion', leccion, lugar: { en: 'consulta', parte: sobra, desde: desde === 'repaso' || desde === 'preguntas' ? desde : 'practica' } };
  }
  if (leccion && nivel === 'leer' && sobra && !desde) return { seccion: 'leccion', leccion, lugar: { en: 'parte', parte: sobra } };
  if (sobra !== undefined) return { seccion: 'perdida' };
  if (leccion && !nivel) return { seccion: 'leccion', leccion, lugar: { en: 'portada' } };
  if (leccion && nivel === 'fin') return { seccion: 'leccion', leccion, lugar: { en: 'fin' } };
  // `pendientes` es una dirección antigua: lo que toca ahora está en Repasar.
  if (leccion && (nivel === 'preguntas' || nivel === 'pendientes')) return { seccion: 'preguntas', leccion };
  const simple = (['hoy', 'practica', 'repasar', 'progreso', 'ajustes', 'buscar'] as const).find((s) => s === seccion);
  return simple && !id ? { seccion: simple } : { seccion: 'perdida' };
}
