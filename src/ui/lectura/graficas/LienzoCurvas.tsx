import type { Caso, Serie, Tramo } from '../../../data/grafica.ts';
import { altura, trazar, type Punto } from './suave.ts';

interface Props {
  caso: Caso;
  /** Todas las que tienen curva en este caso. */
  series: Serie[];
  visibles: string[];
  paso: number;
  /** Sin ella, el dibujo no responde al toque. */
  alElegir?: (paso: number) => void;
}

/* Medidas del dibujo. A 360 px de pantalla, una unidad equivale a un píxel. */
const ANCHO = 310;
const MARGEN = 1;
const ROTULOS = 18;
const FILA = 38;
const ALTO_BANDA = 22;
const GUIAS = 18;

/** Curvas, línea de tiempo y guías hasta los puntos de cada momento. El texto equivalente está fuera del SVG. */
export function LienzoCurvas({ caso, series, visibles, paso, alElegir }: Props) {
  const ax = (x: number): number => MARGEN + (x / caso.fin) * (ANCHO - 2 * MARGEN);
  const x = caso.momentos[paso]?.x ?? 0;
  const activo = (t: Tramo): boolean => x >= t.desde && x < t.hasta;
  const panel = series.length > 1 ? 132 : 56;
  const base = ROTULOS + panel;
  const inicioBandas = base + 6;
  const finBandas = inicioBandas + caso.bandas.length * FILA;

  const elegir = (e: PointerEvent & { currentTarget: SVGSVGElement }): void => {
    const caja = e.currentTarget.getBoundingClientRect();
    const valor = ((e.clientX - caja.left) / caja.width) * caso.fin;
    const distancias = caso.momentos.map((m) => Math.abs(m.x - valor));
    alElegir?.(distancias.indexOf(Math.min(...distancias)));
  };

  const curva = (s: Serie) => {
    const datos = caso.curvas[s.id];
    if (!datos) return null;
    const ay = (nivel: number): number => base - nivel * panel * 0.86;
    const puntos = datos.puntos.map(([px, nivel]): Punto => [ax(px), ay(nivel)]);
    // Sin respaldo en este momento no hay punto sobre la curva.
    const y = caso.momentos[paso]?.estados[s.id] && altura(puntos, ax(x));
    return { s, puntos, y, etiqueta: datos.etiqueta, alto: ay(datos.etiqueta.nivel) };
  };
  const curvas = series.map(curva).filter((c) => c !== null);
  const capa = (s: Serie): string => (visibles.includes(s.id) ? 'g-capa' : 'g-capa g-oculta');

  return (
    <svg class={alElegir ? 'lienzo' : 'lienzo lienzo-quieto'} viewBox={`0 0 ${ANCHO} ${finBandas + (alElegir ? GUIAS : 0)}`} aria-hidden="true"
      onPointerDown={alElegir && ((e) => { e.currentTarget.setPointerCapture(e.pointerId); elegir(e); })}
      onPointerMove={alElegir && ((e) => { if (e.buttons > 0) elegir(e); })}>
      {caso.esquema && <text class="g-nota" x={MARGEN} y={11}>Esquema: no está a escala</text>}
      {caso.marca && (
        <>
          <text class="g-nota" x={ax(caso.marca.x)} y={11}>{caso.marca.nombre}</text>
          <path class="g-marca" d={`M${ax(caso.marca.x)} ${ROTULOS - 2}V${base}`} />
        </>
      )}
      {curvas.map(({ s, puntos }) => <g key={s.id} class={capa(s)}><path class={`g-serie serie-${s.estilo}`} d={trazar(puntos)} /></g>)}
      {/* Un velo atenúa lo que queda fuera de la fase activa; los rótulos van encima para que se lean igual. */}
      {caso.bandas[0]?.tramos.map((t) => (
        <rect key={t.nombre} class={activo(t) ? 'g-velo g-oculta' : 'g-velo'} x={ax(t.desde)} y={ROTULOS} width={ax(t.hasta) - ax(t.desde)} height={panel} />
      ))}
      <path class="g-eje" d={`M${MARGEN} ${base}H${ANCHO - MARGEN}`} />
      <path class="g-linea" d={`M0 ${ROTULOS}V${base}`} style={{ transform: `translateX(${ax(x)}px)` }} />
      {curvas.map(({ s, y, etiqueta, alto }) => (
        <g key={s.id} class={capa(s)}>
          <text class={`g-etiqueta serie-texto-${s.estilo}`} x={ax(etiqueta.x)} y={alto} text-anchor={etiqueta.ancla}>{s.nombre}</text>
          {y !== undefined && <circle class={`g-punto serie-punto-${s.estilo}`} style={{ transform: `translate(${ax(x)}px, ${y}px)` }} r="5" />}
        </g>
      ))}
      {caso.bandas.map((b, i) => {
        const y = inicioBandas + i * FILA;
        return (
          <g key={b.titulo}>
            <text class="g-titulo" x={MARGEN} y={y + 10}>{b.titulo}</text>
            {b.tramos.map((t) => {
              const caja = { x: ax(t.desde), y: y + 14, width: ax(t.hasta) - ax(t.desde), height: ALTO_BANDA };
              return (
                <g key={t.nombre}>
                  <rect class="g-banda" {...caja} />
                  <rect class={activo(t) ? 'g-banda g-activa' : 'g-banda g-activa g-oculta'} {...caja} />
                  <text class={activo(t) ? 'g-fase g-fase-activa' : 'g-fase'} x={caja.x + caja.width / 2} y={y + 29} text-anchor="middle">{t.nombre}</text>
                </g>
              );
            })}
          </g>
        );
      })}
      {alElegir && caso.momentos.map((m, i) => (
        <path key={m.nombre} class={i === paso ? 'g-guia g-guia-activa' : 'g-guia'}
          d={`M${ax(m.x)} ${finBandas}v4L${((i + 0.5) / caso.momentos.length) * ANCHO} ${finBandas + GUIAS}`} />
      ))}
    </svg>
  );
}
