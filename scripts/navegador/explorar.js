/**
 * Toca todas las gráficas para explorar y todos los retos, y mide que nada se corte, se salga ni salte.
 * Uso: npm run build && node scripts/navegador/explorar.js [carpeta]
 * Necesita Playwright y Chromium en el equipo; no son dependencias de la app.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { servir } from '../cuadros/servidor.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const { servidor, direccion } = await servir(process.argv[2] ?? 'dist');
const BASE = new URL('../../content/ginecologia-obstetricia/', import.meta.url);
const TIPOS = ['etapas', 'decidir', 'proporcion', 'plazos', 'reto', 'alternar', 'escala', 'patrones', 'reparto', 'combinar'];
/** Lecciones publicadas con alguna de estas gráficas. */
const lecciones = readdirSync(BASE, { recursive: true }).filter((a) => a.endsWith('graficas.json')).filter((a) => {
  const publicada = readFileSync(new URL(a.replace('graficas.json', 'leccion.md'), BASE), 'utf8').includes('estado: verificado');
  return publicada && Object.values(JSON.parse(readFileSync(new URL(a, BASE), 'utf8'))).some((g) => TIPOS.includes(g.tipo));
}).map((a) => a.split(/[\\/]/).at(-2));
const PANTALLAS = [{ ancho: 360, tema: 'light' }, { ancho: 390, tema: 'dark' }, { ancho: 768, tema: 'light' }, { ancho: 1280, tema: 'dark' }, { ancho: 360, tema: 'dark', letra: 200 }];
let [fallos, vistas] = [0, 0];
const falla = (lugar, que) => { fallos++; console.log('FALLA', lugar, que); };

/** Lo que se corta, se sale o queda pequeño dentro de una figura. */
const mirar = (figura) => {
  const mal = [];
  const caja = figura.getBoundingClientRect();
  for (const e of figura.querySelectorAll('button:not(.cita), input, p, h4, strong, .pin > span, .alcance > span, .escena-rotulo')) {
    const c = e.getBoundingClientRect();
    if (!c.width || e.closest('.solo-lector') || getComputedStyle(e).visibility === 'hidden') continue;
    const nombre = (e.textContent || e.className).trim().slice(0, 30);
    const cuadro = e.closest('.cuadro')?.getBoundingClientRect() ?? caja;
    if (c.right > cuadro.right + 1 || c.left < cuadro.left - 1) mal.push(`se sale: ${nombre}`);
    if (e.matches('button, input') && c.height < 43.5) mal.push(`pequeño: ${nombre}`);
    // Los botones que solo llevan un dibujo lo recortan a propósito.
    if (e.matches('button') && e.textContent && e.scrollWidth > e.clientWidth + 1) mal.push(`se corta: ${nombre}`);
  }
  for (const i of figura.querySelectorAll('img')) if (i.complete && !i.naturalWidth) mal.push(`sin dibujo: ${i.src}`);
  return [...new Set(mal)];
};

async function revisar(p, figura, lugar) {
  vistas++;
  for (const m of await figura.evaluate(mirar)) falla(lugar, m);
}

/** Toca uno por uno: el alto de la escena no debe cambiar. */
async function tocarTodos(p, figura, botones, lugar) {
  const altos = new Set();
  for (let i = 0; i < await botones.count(); i++) {
    await botones.nth(i).click();
    altos.add(Math.round((await figura.locator('.explorar').boundingBox()).height));
    await revisar(p, figura, `${lugar} ${i + 1}`);
  }
  return altos;
}

async function probar(p, figura, lugar) {
  await revisar(p, figura, lugar);
  for (const grupo of ['.escena-pasos button', '.caso-muestras button', '.caso-signos button', '.fichas-objeto button', '.escena-dos button', '.escala-filas button', '.combinar-elegir button']) {
    const altos = await tocarTodos(p, figura, figura.locator(grupo), `${lugar} ${grupo}`);
    if (altos.size > 1 && !lugar.includes('%')) falla(`${lugar} ${grupo}`, `lo de abajo salta: ${[...altos].join(', ')}`);
  }
  const tiempo = figura.locator('.escena-plazos input');
  if (await tiempo.count()) for (const v of ['6', '72', '78', '120', '126', '168']) { await tiempo.fill(v); await revisar(p, figura, `${lugar} ${v} h`); }
  // Retos: se responde siempre lo primero, bien o mal.
  if (await figura.locator('.reto-cuadros').count()) await figura.locator('.reto-cuadros button').first().click();
  while (await figura.locator('.reto-grupos').count()) { await figura.locator('.reto-grupos button').first().click(); await revisar(p, figura, lugar); }
  if (await figura.locator('.reto-opciones').count()) { await figura.locator('.reto-opciones button').first().click(); await figura.locator('.boton-principal').click(); }
  if (await figura.evaluate((f) => f.classList.contains('reto'))) {
    await revisar(p, figura, `${lugar} respondido`);
    if (!(await figura.locator('.figura-practica').count())) falla(lugar, 'al responder no dice para qué sirve');
    await figura.locator('.reto-repetir').click();
    if (await figura.locator('.figura-practica, [data-correcta]').count()) falla(lugar, 'repetir no limpia');
    return;
  }
  await figura.locator('.figura-junto summary').click();
  await p.waitForTimeout(250);
  await revisar(p, figura, `${lugar} todo junto`);
}

const b = await chromium.launch();
for (const { ancho, tema, letra } of PANTALLAS) {
  const contexto = await b.newContext({ viewport: { width: ancho, height: 900 }, colorScheme: tema, serviceWorkers: 'block', reducedMotion: 'reduce' });
  const p = await contexto.newPage();
  p.on('pageerror', (e) => falla(`${ancho} ${tema}`, String(e)));
  await p.goto(`${direccion}#/hoy`);
  // Las barras flotantes taparían lo que se toca.
  await p.addStyleTag({ content: `.lectura-pie, .lectura-barra, .secciones { display: none !important } ${letra ? `html { font-size: ${letra}% }` : ''}` });
  for (const id of lecciones) {
    await p.evaluate((l) => { location.hash = `#/leccion/${l}`; }, id);
    await p.waitForSelector('.portada-avance[data-listo]');
    const partes = await p.locator('.hoja .partes a').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
    for (const parte of partes) {
      await p.evaluate((h) => { location.hash = h; }, parte);
      await p.waitForTimeout(120);
      const figuras = p.locator('.figura:has(.explorar)');
      for (let i = 0; i < await figuras.count(); i++) await probar(p, figuras.nth(i), `${ancho} ${tema}${letra ? ` ${letra} %` : ''} ${parte.split('/').slice(-3).join('/')}`);
    }
  }
  await contexto.close();
}
await b.close();
servidor.close();
if (!vistas) falla('lecciones', 'no se encontró ninguna gráfica');
console.log(fallos ? `${fallos} fallos` : `Todo bien: ${lecciones.length} lecciones, ${vistas} vistas`);
if (fallos) process.exitCode = 1;
