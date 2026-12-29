/**
 * Dibuja los iconos con los colores de tokens.css: el SVG suelto y todos los PNG.
 * Uso: node scripts/iconos.js. Necesita Playwright y Chromium en el equipo; no son dependencias de la app.
 */
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { leerColores } from './colores.ts';

const { chromium } = createRequire(import.meta.url)('playwright');
const { claro, oscuro } = leerColores();
const libro = (tapa, lomo, anillo) =>
  `<path fill="${lomo}" d="M4 1h4v30H4a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z"/><path fill="${tapa}" d="M9.5 1H25a5 5 0 0 1 5 5v20a5 5 0 0 1-5 5H9.5z"/>` +
  `<path fill="none" stroke="${anillo}" stroke-width="3" stroke-linecap="round" d="M24.8 13.2A5.8 5.8 0 1 1 19.8 10.2"/>`;
const svg = (lienzo, dentro) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${lienzo}">${dentro}</svg>`;

const suelto = svg('0 0 32 32', libro(claro['tapa-basico'], claro['tapa-avanzado'], claro.fondo));
/** `margen` deja el libro dentro de la zona segura: el sistema recorta el borde en círculo o en cuadrado redondeado. */
const conFondo = (margen) => {
  const lado = 32 + 2 * margen;
  const fondo = `<path fill="${claro.marca}" d="M${-margen} ${-margen}h${lado}v${lado}h${-lado}z"/>`;
  return svg(`${-margen} ${-margen} ${lado} ${lado}`, fondo + libro(oscuro['tapa-basico'], oscuro['lomo-intermedio'], claro.marca));
};

writeFileSync('public/icono.svg', `${suelto}\n`);
const navegador = await chromium.launch();
for (const [archivo, lado, dibujo] of [
  ['icono-192', 192, suelto], ['icono-512', 512, suelto], ['icono-adaptable-512', 512, conFondo(14.5)], ['icono-apple', 180, conFondo(8)],
]) {
  const pagina = await navegador.newPage({ viewport: { width: lado, height: lado } });
  await pagina.setContent(`<body style="margin:0">${dibujo.replace('<svg', '<svg style="display:block"')}</body>`);
  await pagina.screenshot({ path: `public/${archivo}.png`, omitBackground: true });
  await pagina.close();
}
await navegador.close();
