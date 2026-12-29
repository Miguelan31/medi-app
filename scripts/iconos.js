/**
 * Dibuja los iconos con los colores de tokens.css: los dos SVG y todos los PNG.
 * Uso: node scripts/iconos.js. Necesita Playwright y Chromium en el equipo; no son dependencias de la app.
 */
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { leerColores } from './colores.ts';

const { chromium } = createRequire(import.meta.url)('playwright');
const { claro } = leerColores();
const svg = (lienzo, dentro) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${lienzo}">${dentro}</svg>\n`;

/** El fonendo con cara feliz: auriculares como ojos y resorte como sonrisa. Los mismos trazos que src/entrada/entrada.html. */
function fonendo(tinta) {
  const trazo = (d, color, grosor) => `<path d="${d}" stroke="${tinta ?? color}" stroke-width="${grosor}"/>`;
  const campana = tinta
    ? `<circle cx="180" cy="120" r="28.5" fill="none" stroke="${tinta}" stroke-width="13"/>`
    : `<circle cx="180" cy="120" r="35" fill="${claro.dorado}"/><circle cx="180" cy="120" r="22.7" fill="${claro.fondo}"/>` +
      `<path d="M167 120A13 13 0 0 1 180 107" fill="none" stroke="${claro.dorado}" stroke-width="4.8" stroke-linecap="round"/>`;
  return (
    '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' +
    trazo(`M80 137V151C80 183 104 201 131 201C158 201 180 183 180 153${tinta ? '' : 'V142'}`, claro.coral, 15.5) +
    trazo('M53 65C53 27 15 36 15 80C15 114 44 137 80 137', claro.fondo, 15.5) +
    trazo('M107 65C107 27 145 36 145 80C145 114 116 137 80 137', claro.fondo, 15.5) +
    trazo('M53 91C62 117 98 117 107 91', claro.coral, 13.5) +
    `</g><g fill="${tinta ?? claro.dorado}"><circle cx="53" cy="66" r="13.5"/><circle cx="107" cy="66" r="13.5"/></g>${campana}`
  );
}

/** Centrado en 512. `ancho` lo deja dentro de la zona segura: el sistema recorta el borde en círculo o en cuadrado redondeado. */
function icono(ancho, radio, tinta) {
  const escala = ancho / 220;
  const lugar = [(512 - ancho) / 2 - 2 * escala, (512 - 206 * escala) / 2 - 10 * escala].map((n) => n.toFixed(2)).join(' ');
  const fondo = tinta ? '' : `<rect width="512" height="512" rx="${radio}" fill="${claro.marca}"/>`;
  return svg('0 0 512 512', `${fondo}<g transform="translate(${lugar}) scale(${escala.toFixed(4)})">${fonendo(tinta)}</g>`);
}

const suelto = icono(390, 112);
writeFileSync('public/icono.svg', suelto);
// El sistema le pone su propio color.
writeFileSync('public/icono-un-color.svg', icono(300, 0, '#000'));
const navegador = await chromium.launch();
for (const [archivo, lado, dibujo] of [
  ['icono-192', 192, suelto], ['icono-512', 512, suelto], ['icono-adaptable-512', 512, icono(306, 0)], ['icono-apple', 180, icono(380, 0)],
]) {
  const pagina = await navegador.newPage({ viewport: { width: lado, height: lado } });
  await pagina.setContent(`<body style="margin:0">${dibujo.replace('<svg', '<svg style="display:block"')}</body>`);
  await pagina.screenshot({ path: `public/${archivo}.png`, omitBackground: true });
  await pagina.close();
}
await navegador.close();
