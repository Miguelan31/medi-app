import type { Grafica } from '../src/data/grafica.ts';
import type { Bloque, Fragmento, Seccion } from '../src/data/leccion.ts';
import { ILUSTRACION, numerar } from './reglas-numeros.ts';

/** Marcas para la app o el validador: no se leen. */
const MARCAS = /\{(?:critico|sin-numero|en-fila|frente|contraste|clave|dibujo:[a-z0-9-]+)\}/g;

/** `{dibujo:id}` en la primera celda de una tabla: un cuadro de `id.webp` sobre cada columna. */
export const DIBUJO_TABLA = /\{dibujo:([a-z0-9-]+)\}/;

/** Convierte el Markdown de una lección en su estructura. Admite solo lo descrito en docs/contenido.md. */
export function leerFragmentos(texto: string): Fragmento[] {
  const limpio = texto.replace(MARCAS, '').replace(/\s+/g, ' ').trim();
  return limpio
    .split(/(\*\*[^*]+\*\*|\[[^\]^]+\]\(leccion:[a-z0-9-]+\)|\s*\[\^[^\]]+\](?:\s*\[\^[^\]]+\])*)/)
    .filter(Boolean)
    .map((parte) => {
      if (parte.startsWith('**')) return { fuerte: parte.slice(2, -2) };
      const [, texto, enlace] = /^\[([^\]]+)\]\(leccion:([^)]+)\)$/.exec(parte) ?? [];
      if (texto && enlace) return { texto, enlace };
      const citas = [...parte.matchAll(/\[\^([^\]]+)\]/g)].map((m) => m[1] ?? '');
      return citas.length ? { citas } : parte;
    });
}

/** `[texto](leccion:id)` lleva a otra lección, para no explicar dos veces lo mismo. */
export const ENLACE = /\[[^\]^]+\]\(leccion:([^)]+)\)/g;

const celdas = (linea: string): Fragmento[][] =>
  linea.replace(MARCAS, '').trim().replace(/^\||\|$/g, '').split('|').map(leerFragmentos);

/** `![Descripción](grafica:id)` inserta una gráfica interactiva de graficas.json. */
export const GRAFICA = /^!\[[^\]]*\]\(grafica:([^)]+)\)$/;

function leerTabla(primera: string, resto: string[], graficos: Record<string, string>): Bloque {
  const claves = resto.flatMap((f, i) => (f.includes('{clave}') ? i : []));
  const dibujo = graficos[`dibujo:${DIBUJO_TABLA.exec(primera)?.[1] ?? ''}`];
  return {
    tipo: 'tabla', cabecera: celdas(primera), filas: resto.map(celdas),
    ...(primera.includes('{en-fila}') && { enFila: true as const }),
    ...(primera.includes('{frente}') && { modo: 'frente' as const }), ...(primera.includes('{contraste}') && { modo: 'contraste' as const }),
    ...(claves.length > 0 && { claves }), ...(dibujo && { dibujo }),
  };
}

function leerBloque(texto: string, graficos: Record<string, string>, graficas: Record<string, Grafica>): Bloque {
  const lineas = texto.split('\n');
  const [primera = '', , ...resto] = lineas;
  if (primera.startsWith('### ')) return { tipo: 'subtitulo', id: crearId(primera.slice(4)), texto: primera.slice(4).trim() };
  const interactiva = graficas[GRAFICA.exec(texto)?.[1] ?? ''];
  if (interactiva) return { tipo: 'interactiva', grafica: interactiva };
  const [, pie = '', id, numerada] = ILUSTRACION.exec(texto) ?? [];
  if (id) return { tipo: 'ilustracion', pie, svg: graficos[`ilustracion:${id}`] ?? '', ...(numerada && { numerada: true as const }) };
  const grafico = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(texto);
  if (grafico) return { tipo: 'grafico', pie: grafico[1] ?? '', svg: graficos[grafico[2] ?? ''] ?? '' };
  if (primera.startsWith('|')) return leerTabla(primera, resto, graficos);
  if (/^(?:-|\d+\.) /.test(primera)) {
    const puntos = texto.split(/\n(?=(?:-|\d+\.) )/).map((p) => leerFragmentos(p.replace(/^(?:-|\d+\.) /, '')));
    return { tipo: 'lista', ordenada: !primera.startsWith('-'), puntos };
  }
  return { tipo: 'parrafo', texto: leerFragmentos(texto) };
}

const crearId = (titulo: string): string =>
  titulo.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function leerSecciones(
  markdown: string, graficos: Record<string, string> = {}, graficas: Record<string, Grafica> = {},
): Seccion[] {
  return markdown
    .replaceAll('\r', '')
    .split(/^## /m)
    .slice(1)
    .map((parte) => {
      const [titulo = '', ...resto] = parte.split('\n');
      const bloques = resto.join('\n').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
      return {
        id: crearId(titulo),
        titulo: titulo.trim(),
        bloques: bloques.map((b, i): Bloque => {
          const bloque = leerBloque(b, graficos, graficas);
          const [, , , numerada, compara] = ILUSTRACION.exec(bloques[i - 1] ?? '') ?? [];
          if (!numerada || (bloque.tipo !== 'lista' && bloque.tipo !== 'tabla')) return bloque;
          return { ...bloque, numeros: numerar(b), ...(compara && bloque.tipo === 'tabla' && { compara: true as const }) };
        }),
      };
    });
}
