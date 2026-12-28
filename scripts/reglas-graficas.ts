import { ESTADOS, type Banda, type Caso, type Grafica, type Respaldo } from '../src/data/grafica.ts';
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
  ...(g.tipo === 'curvas' ? g.casos.flatMap(datosDeCaso) : g.rangos.map((r): Dato => [`rango "${r.nombre}"`, r.respaldo])),
  ...(g.tipo === 'rangos' && g.frase ? [['la frase', g.fraseRespaldo] satisfies Dato] : []),
];

function revisarForma(g: Grafica): string[] {
  const p: string[] = [];
  for (const campo of ['titulo', 'leer', 'practica'] as const) if (!g[campo]) p.push(`falta "${campo}"`);
  if (g.tipo === 'rangos') {
    for (const r of g.rangos) {
      if (!(r.desde < r.hasta) || r.desde < g.eje.desde || r.hasta > g.eje.hasta) p.push(`el rango "${r.nombre}" no cabe en el eje`);
      if (r.promedio !== undefined && (r.promedio < r.desde || r.promedio > r.hasta)) p.push(`el promedio de "${r.nombre}" está fuera de su rango`);
    }
    if (!g.frase && !g.ejemplos?.valores.length) p.push('falta "frase" o "ejemplos"');
    for (const e of g.ejemplos?.valores ?? []) if (!e.frase) p.push(`al ejemplo ${e.valor} le falta "frase"`);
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

export function revisarGraficas({ campos, cuerpo, graficas }: Leccion): string[] {
  if (typeof graficas !== 'object' || graficas === null) return ['graficas.json tiene errores'];
  const todas = graficas as Record<string, Grafica>;
  const declaradas = new Set(lista(campos.fuentes));
  const usadas = new Set([...cuerpo.matchAll(/\]\(grafica:([^)]+)\)/g)].map((m) => m[1] ?? ''));
  const p = [...usadas].filter((id) => !todas[id]).map((id) => `falta la gráfica "${id}" en graficas.json`);
  for (const [id, g] of Object.entries(todas)) {
    const conId = (x: string): string => `gráfica "${id}": ${x}`;
    if (!usadas.has(id)) p.push(conId('no aparece en el texto'));
    try {
      p.push(...revisarForma(g).map(conId));
      for (const [nombre, respaldo] of datosDe(g)) {
        if (!respaldo?.length || respaldo.some((r) => !r.seccion)) p.push(conId(`${nombre} necesita fuente y apartado`));
        for (const r of respaldo ?? []) if (!declaradas.has(r.fuente)) p.push(conId(`${nombre} cita "${r.fuente}", que no está en "fuentes"`));
      }
    } catch {
      p.push(conId('le faltan datos obligatorios'));
    }
  }
  return p;
}
