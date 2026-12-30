import type { Grafica } from '../src/data/grafica.ts';
import type { Fuente } from '../src/data/leccion.ts';
import { DIFICULTADES, TIPOS_PRACTICA, type GraficaPregunta, type Opcion, type PreguntaPractica } from '../src/data/practica.ts';
import { ORIGINAL, versionesDe } from '../src/data/versiones.ts';
import { lista, type Leccion } from './lecciones.ts';
import { partesDe } from './cobertura.ts';
import { PARECE_CRITICO } from './reglas.ts';

/** Reglas de practica.json, explicadas en docs/contenido.md. */
const OPCIONES = 4;
/** Una opción no puede ser mucho más corta o más larga que las demás. */
const PROPORCION = 2;
/** Versiones de cada pregunta, contando la original: menos, y la respuesta se aprende de memoria. */
export const VERSIONES = 5;
const CASOS = 2;
const COMODIN = /(?:todas|ninguna) (?:las|de las) (?:anteriores|opciones)|(?:a y b|b y c) son/i;
const POR_LETRA = /\b(?:opción|respuesta|alternativa) [a-d1-4]\b/i;

function revisarOpciones(opciones: Opcion[]): string[] {
  const p: string[] = [];
  if (opciones.length !== OPCIONES) p.push(`necesita ${OPCIONES} opciones`);
  const correctas = opciones.filter((o) => o.correcta === true);
  if (correctas.length !== 1) p.push('debe tener una sola opción correcta');
  for (const clave of ['id', 'texto'] as const) {
    if (new Set(opciones.map((o) => o[clave])).size !== opciones.length) p.push(`hay opciones con el mismo "${clave}"`);
  }
  for (const o of opciones) {
    if (!o.id || !o.texto) p.push('hay una opción sin "id" o sin "texto"');
    if (!o.porque) p.push(`la opción "${o.texto}" no tiene justificación`);
    if (COMODIN.test(o.texto)) p.push(`"${o.texto}" es una opción comodín`);
    if (POR_LETRA.test(o.porque)) p.push('una justificación nombra una opción por su letra, y el orden cambia');
  }
  const largos = opciones.map((o) => o.texto.length);
  const [correcta] = correctas;
  if (correcta && opciones.every((o) => o === correcta || o.texto.length < correcta.texto.length)) p.push('la opción correcta es la más larga');
  if (Math.max(...largos) > Math.min(...largos) * PROPORCION) p.push('las opciones tienen largos muy distintos');
  return p;
}

function revisarGrafica(q: GraficaPregunta, graficas: Record<string, Grafica>): string[] {
  const g = graficas[q.id];
  if (!g) return [`la gráfica "${q.id}" no existe`];
  const p = q.descripcion ? [] : ['a la gráfica le falta "descripcion"'];
  if (g.tipo === 'rangos') {
    if (q.valor !== undefined && (q.valor < g.eje.desde || q.valor > g.eje.hasta)) p.push('el valor marcado no cabe en el eje');
    return p;
  }
  if (g.tipo === 'parametros') return [...p, 'esa gráfica diría la respuesta: no sirve en una pregunta'];
  const caso = g.casos.find((c) => c.id === q.caso);
  if (!caso) return [...p, `el caso "${q.caso ?? ''}" no existe`];
  if (!caso.comparar && !caso.momentos.some((m) => m.nombre === q.momento)) p.push(`el momento "${q.momento ?? ''}" no existe`);
  for (const id of [...(q.visibles ?? []), ...Object.keys(q.rotulos ?? {})]) if (!caso.curvas[id]) p.push(`la curva "${id}" no existe`);
  return p;
}

function revisarPregunta(q: PreguntaPractica, leccion: Leccion, partes: Set<string>, fuentes: Map<string, Fuente>): string[] {
  const { campos } = leccion;
  const p: string[] = [];
  if (!/^[a-z0-9-]+$/.test(q.id)) p.push('el id solo admite minúsculas, números y guiones');
  if (!q.enunciado) p.push('falta "enunciado"');
  if (q.tema !== campos.id || q.nivel !== campos.nivel) p.push('"tema" y "nivel" deben ser los de la lección');
  if (!DIFICULTADES.includes(q.dificultad)) p.push(`"dificultad" debe ser ${DIFICULTADES.join(', ')}`);
  if (!(q.tipo in TIPOS_PRACTICA)) p.push(`"tipo" debe ser ${Object.keys(TIPOS_PRACTICA).join(', ')}`);
  if (!partes.has(q.seccion)) p.push(`el apartado "${q.seccion}" no está en la lección`);
  p.push(...revisarOpciones(q.opciones));
  if ((q.tipo === 'grafica') !== Boolean(q.grafica)) p.push('solo las preguntas de tipo grafica llevan gráfica, y todas ellas');
  if (q.grafica) p.push(...revisarGrafica(q.grafica, leccion.graficas as Record<string, Grafica>));
  const declaradas = lista(campos.fuentes);
  if (!q.fuentes.length || q.fuentes.some((f) => !declaradas.includes(f))) p.push('necesita "fuentes" que estén en la lección');
  else if (q.opciones.some((o) => PARECE_CRITICO.test(`${o.correcta ? o.texto : ''} ${o.porque}`))) {
    if (new Set(q.fuentes).size < 2 && !q.fuentes.some((f) => fuentes.get(f)?.tipo === 'oficial')) p.push('dato crítico sin dos fuentes ni norma oficial');
  }
  return p;
}

const normal = (t: string): string => t.toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim();

/** Cada variante cumple las reglas de una pregunta; juntas, no se repiten entre sí. */
function revisarVariantes(q: PreguntaPractica, leccion: Leccion, partes: Set<string>, fuentes: Map<string, Fuente>): string[] {
  if (q.variantes === undefined) return [];
  const versiones = versionesDe(q);
  const p = versiones.slice(1).flatMap((v) => revisarPregunta({ ...v.pregunta, id: v.version }, leccion, partes, fuentes).map((x) => `variante "${v.version}": ${x}`));
  if (versiones.length < VERSIONES) p.push(`necesita al menos ${VERSIONES - 1} variantes`);
  if (versiones.filter((v) => v.pregunta.tipo === 'caso').length < CASOS) p.push(`al menos ${CASOS} de sus versiones deben ser casos clínicos`);
  if (new Set(versiones.map((v) => v.version)).size !== versiones.length) p.push(`hay variantes con el mismo id o con el id "${ORIGINAL}"`);
  if (new Set(versiones.map((v) => normal(v.pregunta.enunciado))).size !== versiones.length) p.push('hay variantes con el mismo enunciado');
  const correctas = versiones.map((v) => normal(v.pregunta.opciones.find((o) => o.correcta)?.texto ?? ''));
  if (new Set(correctas).size < 2) p.push('la respuesta correcta está escrita igual en todas las versiones');
  return p;
}

export function revisarPractica(leccion: Leccion, fuentes: Map<string, Fuente>): string[] {
  if (leccion.practica === null) return [];
  const banco = leccion.practica as { estado?: string; preguntas?: PreguntaPractica[] } | undefined;
  if (!banco || !Array.isArray(banco.preguntas) || !banco.preguntas.length) return ['practica.json está vacío o tiene errores'];
  const p = banco.estado === 'borrador' || banco.estado === 'verificado' ? [] : ['practica.json: "estado" debe ser borrador o verificado'];
  const partes = partesDe(leccion.cuerpo);
  const vistos = new Set<string>();
  banco.preguntas.forEach((q, i) => {
    const conId = (x: string): string => `práctica ${i + 1} "${q?.id ?? ''}": ${x}`;
    try {
      p.push(...revisarPregunta(q, leccion, partes, fuentes).map(conId), ...revisarVariantes(q, leccion, partes, fuentes).map(conId));
      if (vistos.has(q.id)) p.push(conId('id repetido'));
      vistos.add(q.id);
    } catch {
      p.push(conId('le faltan datos obligatorios'));
    }
  });
  return p;
}
