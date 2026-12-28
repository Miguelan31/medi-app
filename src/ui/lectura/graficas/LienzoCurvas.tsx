import type { Banda, Caso, Momento, Serie, Tramo } from '../../../data/grafica.ts';
import { altura, trazar, type Punto } from './suave.ts';

interface Props {
  caso: Caso;
  /** Todas las que tienen curva en este caso. */
  series: Serie[];
  ocultas: string[];
  momento: Momento;
  alElegir: (paso: number) => void;
}

/* Medidas del dibujo. A 360 px de pantalla, una unidad equivale a un píxel. */
const ANCHO = 280;
const MARGEN = 1;
const ALTO_BANDA = 24;
const PASO_BANDA = 50;
const ALTO_PANEL = 104;
const PASO_PANEL = 134;
const CARACTER = 6.1;
/** Lugar para el nombre de una fase que no cabe en su franja: se escribe debajo. */
const RENGLON = 16;

/** Bandas y curvas del caso, con una línea en el momento elegido. El texto equivalente está fuera del SVG. */
export function LienzoCurvas({ caso, series, ocultas, momento, alElegir }: Props) {
  const ax = (x: number): number => MARGEN + (x / caso.fin) * (ANCHO - 2 * MARGEN);
  const cabe = (t: Tramo): boolean => t.nombre.length * CARACTER < ax(t.hasta) - ax(t.desde);
  const altoBanda = (b: Banda): number => PASO_BANDA + (b.tramos.every(cabe) ? 0 : RENGLON);
  const sumar = (bs: Banda[]): number => bs.reduce((total, b) => total + altoBanda(b), 0);
  const paneles = [...new Set(series.map((s) => s.panel))];
  const altoArriba = 14 + sumar(caso.arriba);
  const altoPaneles = paneles.length * PASO_PANEL;
  const alto = altoArriba + altoPaneles + sumar(caso.abajo);

  // Una banda de comparación es de otro ciclo: las líneas de este terminan antes.
  const altoLinea = alto - sumar(caso.abajo.filter((b) => b.referencia));

  const elegir = (e: PointerEvent & { currentTarget: SVGSVGElement }): void => {
    const caja = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - caja.left) / caja.width) * caso.fin;
    const distancias = caso.momentos.map((m) => Math.abs(m.x - x));
    alElegir(distancias.indexOf(Math.min(...distancias)));
  };

  const bandas: [Banda, number][] = [
    ...caso.arriba.map((b, i): [Banda, number] => [b, 14 + sumar(caso.arriba.slice(0, i))]),
    ...caso.abajo.map((b, i): [Banda, number] => [b, altoArriba + altoPaneles + sumar(caso.abajo.slice(0, i))]),
  ];
  const cajas = ([b, y]: [Banda, number]) => b.tramos.map((t) => (
    <rect key={b.titulo + t.nombre} class={`g-banda g-banda-${t.tono}`} x={ax(t.desde)} y={y + 19}
      width={ax(t.hasta) - ax(t.desde)} height={ALTO_BANDA} />
  ));
  const rotulos = ([b, y]: [Banda, number]) => (
    <g key={b.titulo}>
      <text class="g-titulo" x={MARGEN} y={y + 12}>{b.titulo}</text>
      {b.tramos.map((t) => {
        const ancho = ax(t.hasta) - ax(t.desde);
        return cabe(t)
          ? <text key={t.nombre} class="g-fase" x={ax(t.desde) + ancho / 2} y={y + 35} text-anchor="middle">{t.nombre}</text>
          : <text key={t.nombre} class="g-nota" x={ax(t.desde)} y={y + 57}>{t.nombre}</text>;
      })}
    </g>
  );

  const curva = (s: Serie, base: number) => {
    const datos = caso.curvas[s.id];
    if (!datos) return null;
    const puntos = datos.puntos.map(([x, nivel]): Punto => [ax(x), base - nivel * ALTO_PANEL * 0.86]);
    const y = momento.estados[s.id] && altura(puntos, ax(momento.x));
    const { x, nivel, ancla } = datos.etiqueta;
    return (
      <g key={s.id}>
        <path class={`g-serie serie-${s.estilo}`} d={trazar(puntos)} />
        <text class={`g-etiqueta serie-texto-${s.estilo}`} x={ax(x)} y={base - nivel * ALTO_PANEL * 0.86} text-anchor={ancla}>{s.nombre}</text>
        {y !== undefined && <circle class={`g-punto serie-punto-${s.estilo}`} cx={ax(momento.x)} cy={y} r="5" />}
      </g>
    );
  };

  return (
    <svg class="lienzo" viewBox={`0 0 ${ANCHO} ${alto}`} aria-hidden="true"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); elegir(e); }}
      onPointerMove={(e) => e.buttons > 0 && elegir(e)}>
      {bandas.map(cajas)}
      {caso.marca && (
        <path class="g-marca" d={`M${ax(caso.marca.x)} 33V${altoLinea - 6}`} />
      )}
      <g class="g-linea" style={{ transform: `translateX(${ax(momento.x)}px)` }}>
        <path d={`M0 8V${altoLinea}`} /><circle cy="7" r="6" />
      </g>
      {bandas.map(rotulos)}
      {paneles.map((panel, i) => {
        const base = altoArriba + i * PASO_PANEL + 122;
        return (
          <g key={panel}>
            <text class="g-titulo" x={MARGEN} y={base - 110}>{panel}</text>
            {i === 0 && caso.marca && <text class="g-nota" x={ax(caso.marca.x) + 14} y={base - 88}>{caso.marca.nombre}</text>}
            <path class="g-eje" d={`M${MARGEN} ${base}H${ANCHO - MARGEN}`} />
            {series.filter((s) => s.panel === panel && !ocultas.includes(s.id)).map((s) => curva(s, base))}
          </g>
        );
      })}
    </svg>
  );
}
