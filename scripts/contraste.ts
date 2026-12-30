import type { Paleta } from './colores.ts';

type Rgb = [number, number, number];

/** Lee `#rrggbb` o `rgb(r g b / a)`. */
export function leerColor(texto: string): { rgb: Rgb; alfa: number } {
  const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(texto);
  if (hex) return { rgb: hex.slice(1).map((h) => Number.parseInt(h, 16)) as Rgb, alfa: 1 };
  const n = /^rgb\(([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/.exec(texto);
  if (!n) throw new Error(`Color no reconocido: ${texto}`);
  return { rgb: [Number(n[1]), Number(n[2]), Number(n[3])], alfa: Number(n[4] ?? 1) };
}

const mezclar = (arriba: string, abajo: Rgb, extra = 1): Rgb => {
  const { rgb, alfa } = leerColor(arriba);
  return rgb.map((v, i) => v * alfa * extra + (abajo[i] ?? 0) * (1 - alfa * extra)) as Rgb;
};

const luz = (rgb: Rgb): number => {
  const [r = 0, g = 0, b = 0] = rgb.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export function contraste(a: Rgb, b: Rgb): number {
  const [claro = 0, oscuro = 0] = [luz(a), luz(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (oscuro + 0.05);
}

export interface Medida { par: string; valor: number; minimo: number }

/** Todas las parejas de la interfaz en un modo, con el fondo real cuando hay transparencias. */
export function medirPaleta(p: Paleta, tintes: string[]): Medida[] {
  const c = (n: string): string => p[n] ?? n;
  const solido = (n: string): Rgb => leerColor(c(n)).rgb;
  const medidas: Medida[] = [];
  const medir = (frente: string, fondo: string, minimo: number, capas: Rgb[]): void => {
    const valor = Math.min(...capas.map((capa) => contraste(mezclar(c(frente), capa), capa)));
    medidas.push({ par: `${frente} / ${fondo}`, valor, minimo });
  };
  const degradado = ['fondo', 'fondo-final', ...tintes].map(solido);
  const tarjetas = degradado.map((d) => mezclar(c('tarjeta'), d));
  const lisos = ['superficie', 'fondo'].map(solido);
  const paginas = [...degradado, ...tarjetas, ...lisos];
  for (const texto of ['texto', 'texto-2', 'marca', 'error', 'exito', 'dorado-texto']) medir(texto, 'cualquier fondo de página', 4.5, paginas);
  for (const texto of ['texto', 'texto-2']) medir(texto, 'suave y banda', 4.5, [solido('suave'), solido('banda')]);
  medir('sobre-accion', 'accion', 4.5, [solido('accion')]);
  medir('sobre-accion', 'accion-activa', 4.5, [solido('accion-activa')]);
  medir('sobre-accion', 'marca', 4.5, [solido('marca')]);
  for (const texto of ['consulta-texto', 'consulta-titulo']) medir(texto, 'consulta', 4.5, [solido('consulta')]);
  for (const texto of ['escena-texto', 'escena-texto-2', 'escena-acento', 'escena-si', 'escena-no']) medir(texto, 'escena', 4.5, [solido('escena')]);
  medir('escena-texto', 'escena-alta', 4.5, [solido('escena-alta')]);
  // Lo lleno se distingue de lo vacío, y lo que queda a medias, también.
  medir('escena-acento', 'escena-punto', 3, [solido('escena-punto')]);
  medir('dibujo-tinta', 'escena-acento', 4.5, [solido('escena-acento')]);
  medir('dibujo-papel', 'dibujo-tinta', 4.5, [solido('dibujo-tinta')]);
  medir('texto', 'navegacion', 4.5, [solido('navegacion')]);
  for (const estado of ['error', 'exito']) {
    medir('texto', `${estado}-fondo`, 4.5, [solido(`${estado}-fondo`)]);
    medir(estado, `${estado}-fondo`, 4.5, [solido(`${estado}-fondo`)]);
    medir('superficie', `${estado} (icono)`, 3, [solido(estado)]);
  }
  medir('borde-control', 'cualquier fondo de página', 3, paginas);
  medir('dorado-barra', 'cualquier fondo de página', 3, paginas);
  // `borde` es la barra vacía normal; `suave`, la de "más contraste".
  for (const barra of ['dorado-barra', 'marca']) medir(barra, 'barra vacía', 3, [solido('borde'), solido('suave')]);
  medir('dibujo-freno', 'fondo de lectura', 3, [solido('fondo')]);
  for (const s of ['serie-1', 'serie-2', 'serie-3', 'serie-4']) {
    medir(s, 'superficie y fondo', 4.5, lisos);
    // El tejido es la serie al 16 % sobre la superficie: así lo pinta grafico.css.
    const tejido = mezclar(c(s), solido('superficie'), 0.16);
    medir(s, 'su tejido', 3, [tejido]);
    medir('texto', `tejido de ${s}`, 4.5, [tejido]);
  }
  // Detrás del vidrio puede quedar texto, un tomo o cualquier serie: se mide el peor caso, sin desenfoque.
  const detras = ['texto', 'fondo', 'superficie', 'tapa-basico', 'tapa-avanzado', 'exito', 'error', 'serie-1', 'serie-2', 'dorado-barra'].map(solido);
  const vidrios = detras.map((d) => mezclar(c('vidrio'), d));
  for (const texto of ['texto', 'texto-2', 'vidrio-texto']) medir(texto, 'vidrio, con contenido detrás', 4.5, vidrios);
  medir('seccion', 'vidrio y su marca activa', 4.5, vidrios.map((v) => mezclar(c('seccion-fondo'), v)));
  for (const nivel of ['basico', 'intermedio', 'avanzado']) {
    medir('sobre-tomo', `tomo ${nivel}`, 4.5, [solido(`tapa-${nivel}`)]);
    medir('dorado', `tomo ${nivel}`, 3, [solido(`tapa-${nivel}`)]);
  }
  return medidas;
}
