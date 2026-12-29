import { readFileSync } from 'node:fs';

/** Los colores de cada modo, por su nombre en tokens.css y sin los dos guiones. */
export type Paleta = Record<string, string>;
type Completa = Paleta & Record<'fondo' | 'navegacion' | 'marca', string>;
export interface Colores { claro: Completa; oscuro: Completa }

const leer = (ruta: string): string => readFileSync(new URL(ruta, import.meta.url), 'utf8');

/** Lee los dos bloques de color de src/styles/tokens.css: es el único sitio donde se escriben. */
export function leerColores(css = leer('../src/styles/tokens.css')): Colores {
  const bloque = (selector: string): Paleta => {
    const cuerpo = css.split(`\n${selector} {`)[1]?.split('}')[0];
    if (!cuerpo) throw new Error(`Falta el bloque ${selector} en tokens.css`);
    return Object.fromEntries([...cuerpo.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, nombre = '', valor = '']) => [nombre, valor.trim()]));
  };
  const nivel = (previo: string, id: string): Paleta => {
    const [, tapa = '', lomo = ''] = css.match(new RegExp(`\\n${previo}\\[data-nivel='${id}'\\] \\{ --materia: ([^;]+); --lomo: ([^;]+);`)) ?? [];
    return { [`tapa-${id}`]: tapa, [`lomo-${id}`]: lomo };
  };
  const tomos = (previo: string): Paleta => Object.assign({}, ...['basico', 'intermedio', 'avanzado'].map((id) => nivel(previo, id)));
  const completa = (paleta: Paleta): Completa => {
    const { fondo, navegacion, marca } = paleta;
    if (!fondo || !navegacion || !marca) throw new Error('Faltan --fondo, --navegacion o --marca en tokens.css');
    return { ...paleta, fondo, navegacion, marca };
  };
  const claro = completa({ ...bloque(':root'), ...tomos('') });
  return { claro, oscuro: completa({ ...claro, ...bloque("[data-tema='oscuro']"), ...tomos("\\[data-tema='oscuro'\\] ") }) };
}

const sinComentarios = (codigo: string): string => codigo.replace(/\/\*\*.*?\*\/|(?:^|\s)\/\/.*$/gm, '').replace(/\n\s*/g, '\n').trim();

/** Lo que index.html necesita antes del primer dibujo: decidir el modo y tener ya su fondo. */
export const arranque = ({ claro, oscuro }: Colores): string =>
  `<style>html{color-scheme:light;background:${claro.fondo}}@media screen{html[data-tema=oscuro]{color-scheme:dark;background:${oscuro.fondo}}}</style>\n` +
  `    <script>${sinComentarios(leer('../src/arranque.js'))}</script>`;

/** Marcas que rodean la entrada animada: con ellas las pruebas de otras animaciones la quitan. */
export const MARCAS_ENTRADA = ['<!-- entrada -->', '<!-- /entrada -->'] as const;

/** La entrada animada, en línea para que se vea desde el primer instante. */
export const entrada = ({ claro }: Colores): string =>
  `${MARCAS_ENTRADA[0]}${leer('../src/entrada/entrada.html').replace(/%([a-z]+)%/g, (_, nombre: string) => {
    const color = claro[nombre];
    if (!color) throw new Error(`Falta --${nombre} en tokens.css`);
    return color;
  })}<script>${sinComentarios(leer('../src/entrada/entrada.js'))}</script>${MARCAS_ENTRADA[1]}`;
