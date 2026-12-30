import { ESTADOS, type Banda, type Caso, type Grafica, type Respaldo } from '../src/data/grafica.ts';
import { esExplorar } from '../src/data/explorar.ts';
import { imagenDe } from './dibujos-graficas.ts';
import { datosDeExplorar, revisarExplorar } from './reglas-explorar.ts';
import { lista, type Leccion } from './lecciones.ts';

/** Todo dato de una gráfica debe decir su fuente y el apartado exacto. Lo que no los tenga no se puede mostrar. */
type Dato = [nombre: string, respaldo: Respaldo[] | undefined];

function datosDeCaso(caso: Caso): Dato[] {
  const bandas = caso.bandas.map((b: Banda): Dato => [`${caso.id}, fases "${b.titulo}"`, b.respaldo]);
  const momentos = caso.momentos.flatMap((m): Dato[] => [
    [`${caso.id}, "${m.nombre}"`, m.respaldo],
    ...Object.entries(m.estados).map(([serie, e]): Dato => [`${caso.id}, "${m.nombre}", ${serie}`, e.respaldo]),
  ]);
  const practica: Dato[] = caso.practica ? [[`${caso.id}, "En la práctica"`, caso.practicaRespaldo]] : [];
  return [...bandas, ...momentos, ...practica];
}

export const datosDe = (g: Grafica): Dato[] => [
  ['"En la práctica"', g.practicaRespaldo],
  ...(esExplorar(g) ? datosDeExplorar(g) : []),
  ...(g.tipo === 'curvas' ? g.casos.flatMap(datosDeCaso) : []),
  ...(g.tipo === 'parametros' ? g.parametros.map((x): Dato => [`parámetro "${x.nombre}"`, x.respaldo]) : []),
  ...(g.tipo === 'rangos' ? g.rangos.map((r): Dato => [`rango "${r.nombre}"`, r.respaldo]) : []),
  ...(g.tipo === 'rangos' && g.frase ? [['la frase', g.fraseRespaldo] satisfies Dato] : []),
];

function revisarForma(g: Grafica): string[] {
  const p: string[] = [];
  for (const campo of ['titulo', 'leer', 'practica'] as const) if (!g[campo]) p.push(`falta "${campo}"`);
  if (esExplorar(g)) return [...p, ...revisarExplorar(g)];
  if (g.tipo === 'rangos') {
    for (const r of g.rangos) {
      if (!(r.desde < r.hasta) || r.desde < g.eje.desde || r.hasta > g.eje.hasta) p.push(`el rango "${r.nombre}" no cabe en el eje`);
      if (r.promedio !== undefined && (r.promedio < r.desde || r.promedio > r.hasta)) p.push(`el promedio de "${r.nombre}" está fuera de su rango`);
    }
    if (!g.frase && !g.ejemplos?.valores.length) p.push('falta "frase" o "ejemplos"');
    if (g.ejemplos) {
      for (const r of g.rangos) if (!r.quien || r.fuera?.length !== 2) p.push(`con "ejemplos", el rango "${r.nombre}" necesita "quien" y "fuera"`);
      for (const v of g.ejemplos.valores) if (v < g.eje.desde || v > g.eje.hasta) p.push(`el ejemplo ${v} no cabe en el eje`);
      if (!g.ejemplos.pregunta || !g.ejemplos.que) p.push('a "ejemplos" le falta "pregunta" o "que"');
    }
    return p;
  }
  if (g.tipo === 'parametros') {
    for (const x of g.parametros) {
      if (!x.mira) p.push(`"${x.nombre}" no dice qué se mira`);
      if (!x.escalas.length || x.escalas.some((s) => s.zonas.filter((z) => z.normal).length !== 1)) p.push(`"${x.nombre}" necesita una sola zona normal en cada escala`);
      if (x.escalas.length > 1 && x.escalas.some((s) => !s.para)) p.push(`"${x.nombre}" tiene varias escalas y alguna no dice para quién es`);
    }
    return p;
  }
  const series = new Set(g.series.map((s) => s.id));
  for (const id of g.visibles) if (!series.has(id)) p.push(`"visibles" nombra "${id}", que no es una serie`);
  for (const caso of g.casos) {
    if (caso.comparar && !caso.bandas.slice(1).some((b) => b.referencia)) p.push(`${caso.id}: para comparar falta una banda de referencia`);
    for (const id of Object.keys(caso.curvas)) if (!series.has(id)) p.push(`${caso.id}: la curva "${id}" no es una serie`);
    if (caso.inicio && !caso.momentos.some((m) => m.nombre === caso.inicio)) p.push(`${caso.id}: el momento inicial "${caso.inicio}" no existe`);
    for (const m of caso.momentos) {
      for (const [id, { estado }] of Object.entries(m.estados)) {
        if (!caso.curvas[id]) p.push(`${caso.id}, "${m.nombre}": "${id}" tiene estado pero no curva`);
        if (!(estado in ESTADOS)) p.push(`${caso.id}, "${m.nombre}": el estado "${estado}" no existe`);
      }
    }
  }
  return p;
}

/** 300 KB: se guardan todas para usarlas sin internet. */
export const PESO_MAXIMO = 300 * 1024;

export function revisarGraficas({ campos, cuerpo, graficas, imagenes }: Leccion): string[] {
  if (typeof graficas !== 'object' || graficas === null) return ['graficas.json tiene errores'];
  const todas = graficas as Record<string, Grafica>;
  const declaradas = new Set(lista(campos.fuentes));
  const usadas = new Set([...cuerpo.matchAll(/\]\(grafica:([^)]+)\)/g)].map((m) => m[1] ?? ''));
  /** Fuentes que cita la parte del texto donde está cada gráfica. Un reto repasa el tema entero. */
  const cerca = (id: string, g: Grafica): string => (g.tipo === 'reto' ? cuerpo : cuerpo.split(/^## /m).find((x) => x.includes(`](grafica:${id})`)) ?? '');
  const p = [...usadas].filter((id) => !todas[id]).map((id) => `falta la gráfica "${id}" en graficas.json`);
  for (const [id, g] of Object.entries(todas)) {
    const conId = (x: string): string => `gráfica "${id}": ${x}`;
    if (!usadas.has(id)) p.push(conId('no aparece en el texto'));
    try {
      const imagen = imagenDe(g);
      if (imagen && !imagenes[`${imagen}.webp`]) p.push(conId(`falta "${imagen}.webp"`));
      else if (imagen && (imagenes[`${imagen}.webp`]?.peso ?? 0) > PESO_MAXIMO) p.push(conId(`"${imagen}.webp" pasa de 300 KB`));
      p.push(...revisarForma(g).map(conId));
      for (const [nombre, respaldo] of datosDe(g)) {
        const suelta = (r: Respaldo): boolean => !r.seccion && !(esExplorar(g) && cerca(id, g).includes(`[^${r.fuente}]`));
        if (!respaldo?.length || respaldo.some(suelta)) p.push(conId(`${nombre} necesita fuente y apartado, o citar esa fuente en la misma parte`));
        for (const r of respaldo ?? []) if (!declaradas.has(r.fuente)) p.push(conId(`${nombre} cita "${r.fuente}", que no está en "fuentes"`));
      }
    } catch {
      p.push(conId('le faltan datos obligatorios'));
    }
  }
  return p;
}
