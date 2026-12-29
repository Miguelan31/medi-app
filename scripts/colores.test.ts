import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { arranque, leerColores } from './colores.ts';
import { leerColor, medirPaleta } from './contraste.ts';

const RAIZ = new URL('../', import.meta.url);
const TOKENS = 'src/styles/tokens.css';
const leer = (ruta: string): string => readFileSync(new URL(ruta, RAIZ), 'utf8');
const archivos = (carpeta: string, tipos: RegExp): string[] =>
  readdirSync(new URL(carpeta, RAIZ), { recursive: true, encoding: 'utf8' }).filter((f) => tipos.test(f)).map((f) => `${carpeta}/${f.replaceAll('\\', '/')}`);

const COLOR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/gi;
/** Nombres de color como valor: no confunde `white-space` ni palabras de un texto. */
const NOMBRE = /(?:color|background|fill|stroke|border[\w-]*|shadow|outline)["']?\s*[:=]\s*["']?[^;"'}]*\b(?:white|black|red|green|blue|gray|grey|gold|orange|yellow|purple|pink|brown)\b(?!-)/gi;
const coloresDe = (texto: string): string[] => {
  const limpio = texto.replace(/\/\*[\s\S]*?\*\//g, '');
  return [...(limpio.match(COLOR) ?? []), ...(limpio.match(NOMBRE) ?? [])];
};

test('ningún color se escribe fuera de tokens.css', () => {
  const revisados = [...archivos('src', /\.(css|tsx?|js)$/), ...archivos('content', /\.svg$/), 'index.html', 'vite.config.ts'].filter((f) => f !== TOKENS);
  assert.ok(revisados.length > 60);
  assert.deepEqual(revisados.flatMap((f) => coloresDe(leer(f)).map((c) => `${f}: ${c}`)), []);
});

test('la búsqueda de colores reconoce cada forma de escribirlos', () => {
  for (const caso of ['color: #fff', 'fill="#a1b2c3"', 'background: rgb(0 0 0 / 0.5)', 'color: white', 'stroke="black"']) assert.notDeepEqual(coloresDe(caso), [], caso);
  for (const caso of ['white-space: nowrap', "id: '#main'", 'color: var(--texto)', '/* #fff */']) assert.deepEqual(coloresDe(caso), [], caso);
});

test('el icono solo usa colores de la marca', () => {
  const { claro, oscuro } = leerColores();
  const marca = new Set([...Object.values(claro), ...Object.values(oscuro)].map((c) => c.toLowerCase()));
  for (const color of leer('public/icono.svg').match(COLOR) ?? []) assert.ok(marca.has(color.toLowerCase()), color);
});

test('los dos modos definen los mismos colores', () => {
  const { claro, oscuro } = leerColores();
  const propios = leer(TOKENS).split("\n[data-tema='oscuro'] {")[1]?.split('}')[0] ?? '';
  for (const [nombre, valor] of Object.entries(claro)) {
    if (!/^#|^rgb\(/.test(valor) || /^(tapa|lomo)-/.test(nombre)) continue;
    assert.ok(propios.includes(`--${nombre}:`), `falta --${nombre} en el modo oscuro`);
    leerColor(oscuro[nombre] ?? '');
  }
});

test('contraste AA en los dos modos: 4,5 en texto y 3 en gráficos y controles', () => {
  const css = leer(TOKENS);
  const colores = leerColores(css);
  const tintes = (previo: string): string[] => [...css.matchAll(new RegExp(`\\n${previo}\\[data-tinte='\\w+'\\] \\{ --tinte: (#\\w+);`, 'g'))].map((m) => m[1] ?? '');
  const casos = { claro: ['tinte', ...tintes('')], oscuro: ['tinte', ...tintes("\\[data-tema='oscuro'\\]")] };
  const malos = (['claro', 'oscuro'] as const).flatMap((modo) => {
    assert.equal(casos[modo].length, 3);
    return medirPaleta(colores[modo], casos[modo]).filter((m) => m.valor < m.minimo).map((m) => `${modo}: ${m.par} ${m.valor.toFixed(2)}`);
  });
  assert.deepEqual(malos, []);
});

test('el arranque lleva el fondo de cada modo y ninguna línea que lo rompa', () => {
  const colores = leerColores();
  const html = arranque(colores);
  assert.ok(html.includes(colores.claro.fondo) && html.includes(colores.oscuro.fondo));
  assert.equal(html.match(/<\/script>/g)?.length, 1);
});
