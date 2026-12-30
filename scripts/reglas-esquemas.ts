import type { GraficaEsquema } from '../src/data/esquemas.ts';
import type { Grafica } from '../src/data/grafica.ts';
import type { Dato } from './reglas-explorar.ts';

const ESQUEMAS = ['alternar', 'escala', 'patrones', 'reparto', 'combinar'];
export const esEsquema = (g: Grafica): g is GraficaEsquema => ESQUEMAS.includes(g.tipo);

/** Todo lo que se afirma en un esquema, con su respaldo. */
export function datosDeEsquema(g: GraficaEsquema): Dato[] {
  switch (g.tipo) {
    case 'alternar': return g.situaciones.map((s) => [`"${s.boton}"`, s.respaldo]);
    case 'escala': return g.tramos.map((t) => [`"${t.nombre}"`, t.respaldo]);
    case 'patrones': return g.patrones.map((x) => [`"${x.nombre}"`, x.respaldo]);
    case 'reparto': return g.partes.map((x) => [`"${x.nombre}"`, x.respaldo]);
    case 'combinar': return g.resultados.flat().map((r) => [`"${r.raiz}${r.final}"`, r.respaldo]);
  }
}

export function revisarEsquema(g: GraficaEsquema): string[] {
  const p = g.elige ? [] : ['falta "elige"'];
  switch (g.tipo) {
    case 'alternar':
      if (g.situaciones.length < 2 || g.situaciones.length > 3) p.push('lleva 2 o 3 situaciones');
      for (const s of g.situaciones) for (const c of s.cuadros) if (c.en < 0 || c.en >= g.cuadros) p.push(`"${c.nombre}" pide un cuadro que no existe`);
      return p;
    case 'escala':
      if (!g.tramos.some((t) => t.nombre === g.inicio)) p.push(`el inicio "${g.inicio}" no es un tramo`);
      for (const t of g.tramos) {
        if (!(t.desde < t.hasta) || t.desde < g.eje.desde || t.hasta > g.eje.hasta) p.push(`"${t.nombre}" no cabe en el eje`);
        if (g.imagen && (t.en === undefined || t.en >= (g.cuadros ?? 0))) p.push(`"${t.nombre}" pide un cuadro que no existe`);
      }
      return p;
    case 'patrones':
      for (const x of g.patrones) if (x.curva.some(([d, v]) => d < 0 || d > g.hasta || v < 0 || v > 100)) p.push(`"${x.nombre}" se sale del dibujo`);
      return p;
    case 'reparto': {
      const total = g.partes.reduce((n, x) => n + x.cuantos, 0);
      if (total !== 10) p.push(`las partes suman ${total}, no 10`);
      return p;
    }
    case 'combinar':
      if (g.resultados.length !== g.filas.opciones.length || g.resultados.some((r) => r.length !== 2)) p.push('necesita un resultado por cada combinación');
      return p;
  }
}
