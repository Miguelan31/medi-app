import type { GraficaExplorar, GraficaReto } from '../src/data/explorar.ts';
import type { Respaldo } from '../src/data/grafica.ts';
import { datosDeEsquema, esEsquema, revisarEsquema } from './reglas-esquemas.ts';
import { OBJETOS, objetosDe } from './dibujos-graficas.ts';

export type Dato = [nombre: string, respaldo: Respaldo[] | undefined];

/** Todo lo que se afirma en una gráfica para explorar, con su respaldo. */
export function datosDeExplorar(g: GraficaExplorar): Dato[] {
  const con = (lista: { nombre: string; respaldo: Respaldo[] }[]): Dato[] => lista.map((x) => [`"${x.nombre}"`, x.respaldo]);
  if (esEsquema(g)) return datosDeEsquema(g);
  switch (g.tipo) {
    case 'etapas': return [...con(g.etapas), ...(g.tiempo ? [['el tiempo', g.tiempo.respaldo] satisfies Dato] : [])];
    case 'decidir': return con([...g.muestras, ...g.signos]);
    case 'proporcion': return [...con(g.metodos), ['la distancia', g.distancia.respaldo], ['la referencia', g.referencia.respaldo]];
    case 'plazos': return con([...g.opciones, ...(g.ademas ?? [])]);
    case 'reto': return con(g.reto.forma === 'clasificar' ? g.reto.cartas : g.reto.opciones);
  }
}

function revisarReto({ reto }: GraficaReto): string[] {
  const p: string[] = [];
  if (reto.forma === 'clasificar') {
    for (const grupo of [0, 1]) if (!reto.cartas.some((c) => c.grupo === grupo)) p.push(`el grupo "${reto.grupos[grupo] ?? ''}" queda vacío`);
    return p;
  }
  const bien = reto.opciones.filter((o) => o.correcta).length;
  if (reto.forma === 'elegir' && bien !== 1) p.push('necesita una sola correcta');
  if (reto.forma === 'marcar' && (!bien || bien === reto.opciones.length)) p.push('necesita opciones correctas y otras que no');
  return p;
}

export function revisarExplorar(g: GraficaExplorar): string[] {
  const p = [...new Set(objetosDe(g))].filter((o) => !OBJETOS.has(o)).map((o) => `falta el dibujo "${o}" en graficas/objetos`);
  if (esEsquema(g)) return [...p, ...revisarEsquema(g)];
  switch (g.tipo) {
    case 'reto': return [...p, ...revisarReto(g)];
    case 'etapas':
      if (g.etapas.length < 2 || g.etapas.length > 5) p.push('lleva de 2 a 5 etapas');
      if (!g.imagen && g.etapas.some((e) => !e.objeto)) p.push('sin "imagen", cada etapa necesita "objeto"');
      for (const e of g.etapas) for (const n of e.pines ?? []) if (Math.min(n.x, n.y) < 0 || Math.max(n.x, n.y) > 100) p.push(`"${n.nombre}" queda fuera del dibujo`);
      return p;
    case 'decidir':
      if (!g.muestras.some((m) => m.estudia) || g.muestras.every((m) => m.estudia)) p.push('necesita muestras de las dos clases');
      return p;
    case 'proporcion':
      if (g.metodos.find((m) => m.nombre === g.inicio)?.valores[1] === undefined) p.push(`el inicio "${g.inicio}" no se puede elegir`);
      for (const m of g.metodos) {
        if (m.valores.some((v) => v !== undefined && (v < 0 || v > 100))) p.push(`"${m.nombre}" no es una cifra de cada 100`);
        if (!g.grupos[m.grupo]) p.push(`"${m.nombre}" no tiene grupo`);
      }
      return p;
    case 'plazos':
      if (g.eje.inicio > g.eje.hasta || g.eje.inicio % g.eje.paso) p.push('el inicio no cabe en el eje');
      for (const o of g.opciones) {
        if (o.hasta === undefined) continue;
        if (o.hasta >= g.eje.hasta) p.push(`el plazo de "${o.nombre}" no cabe en el eje`);
        // Con otro paso, el deslizador saltaría justo el último momento en que sirve.
        if (o.hasta % g.eje.paso) p.push(`el plazo de "${o.nombre}" no cae en un paso del eje`);
        if (!o.despues) p.push(`"${o.nombre}" no dice qué pasa después de su plazo`);
      }
      return p;
  }
}
