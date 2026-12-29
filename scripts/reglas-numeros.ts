import type { Leccion } from './lecciones.ts';

/** `![Pie](ilustracion:id)`, con ` numerada` si sus números son los de la lista o tabla que sigue y ` compara` si se leen todos los encabezados. */
export const ILUSTRACION = /^!\[([^\]]*)\]\(ilustracion:([a-z0-9-]+)( numerada)?( compara)?\)$/;

/** Número de cada fila o punto. Lleva `{sin-numero}` lo que no está en el dibujo. */
export function numerar(bloque: string): (number | null)[] {
  const filas = bloque.startsWith('|') ? bloque.split('\n').slice(2) : bloque.split(/\n(?=(?:-|\d+\.) )/);
  let n = 0;
  return filas.map((f) => (f.includes('{sin-numero}') ? null : ++n));
}

const esLista = (bloque: string): boolean => /^(?:\||-\s|\d+\.\s)/.test(bloque);

/** Cada número del dibujo tiene su fila y cada fila numerada está en el dibujo. */
export function revisarNumeros({ cuerpo, graficos }: Pick<Leccion, 'cuerpo' | 'graficos'>): string[] {
  const p: string[] = [];
  const bloques = cuerpo.replaceAll('\r', '').split(/\n\s*\n/).map((b) => b.trim());
  bloques.forEach((bloque, i) => {
    if (!bloque.includes('](ilustracion:')) return;
    const [, , id = '', numerada] = ILUSTRACION.exec(bloque) ?? [];
    if (!id) return void p.push(`la ilustración está mal escrita: "${bloque.slice(0, 60)}"`);
    const enDibujo = new Set([...(graficos[`${id}.svg`] ?? '').matchAll(/class="il-num-t"[^>]*>(\d+)</g)].map((m) => Number(m[1])));
    if (!numerada) {
      if (enDibujo.size) p.push(`"${id}" lleva números: escribe "ilustracion:${id} numerada"`);
      return;
    }
    const siguiente = bloques[i + 1] ?? '';
    if (!esLista(siguiente)) return void p.push(`"${id}" es numerada: debe ir justo antes de su lista o tabla`);
    const filas = new Set(numerar(siguiente).filter((n) => n !== null));
    for (const n of enDibujo) if (!filas.has(n)) p.push(`el número ${n} de "${id}" no tiene fila`);
    for (const n of filas) if (!enDibujo.has(n)) p.push(`la fila ${n} no está en el dibujo "${id}"; si no le corresponde, márcala con {sin-numero}`);
    if (filas.size < 3) p.push(`"${id}" se numera solo si coinciden tres filas o más`);
  });
  return p;
}
