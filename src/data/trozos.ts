import type { Bloque, Fragmento } from './leccion.ts';

/** Lo que va de un subtítulo al siguiente. En computador, su dibujo queda al lado del texto. */
export interface Trozo {
  subtitulo?: { id: string; texto: string };
  bloques: Bloque[];
  dibujo?: Extract<Bloque, { tipo: 'ilustracion' }>;
  /** Es una utilidad clínica: va entero en el recuadro. */
  consulta: boolean;
}

/** Separa por subtítulos. Un segundo dibujo empieza otro trozo: cada uno queda junto a lo que explica. */
export function trozos(bloques: Bloque[]): Trozo[] {
  const salida: Trozo[] = [{ bloques: [], consulta: false }];
  for (const b of bloques) {
    let actual = salida.at(-1)!;
    if (b.tipo === 'subtitulo' || (b.tipo === 'ilustracion' && actual.dibujo)) salida.push((actual = { bloques: [], consulta: false }));
    if (b.tipo === 'subtitulo') {
      actual.subtitulo = { id: b.id, texto: b.texto };
      actual.consulta = b.texto.startsWith('Utilidad clínica');
      continue;
    }
    if (b.tipo === 'ilustracion') actual.dibujo = b;
    actual.bloques.push(b);
  }
  return salida.filter((t) => t.subtitulo || t.bloques.length);
}

const AVISOS: Record<string, string> = {
  'Utilidad clínica:': 'En la consulta',
  'Signo de alarma:': 'Signo de alarma',
  'Paso de seguridad:': 'Paso de seguridad',
};

/** Un párrafo clínico, con el título de su recuadro y el texto sin la entrada en negrita. */
export function avisoClinico([primero, segundo, ...resto]: Fragmento[]): { titulo: string; texto: Fragmento[] } | undefined {
  const titulo = typeof primero === 'object' && 'fuerte' in primero ? AVISOS[primero.fuerte] : undefined;
  if (!titulo || segundo === undefined) return undefined;
  const inicio = typeof segundo === 'string' ? segundo.trimStart().replace(/^\p{L}/u, (l) => l.toUpperCase()) : segundo;
  return { titulo, texto: [inicio, ...resto] };
}

/** Texto sin citas ni marcas. */
export const plano = (texto: Fragmento[]): string =>
  texto.map((f) => (typeof f === 'string' ? f : 'fuerte' in f ? f.fuerte : 'enlace' in f ? f.texto : '')).join('').trim();

/** Cierra con punto lo que deja de estar en una celda, sin tocar lo que ya tiene signo. */
export const conPunto = (texto: Fragmento[]): Fragmento[] => (/(?:[.:;?!)]|^—|^)$/.test(plano(texto)) ? texto : [...texto, '.']);

/** Encabezado de una columna escrito delante de su dato. */
export const conDosPuntos = (texto: string): string => (/[?:]$/.test(texto) ? texto : `${texto}:`);
