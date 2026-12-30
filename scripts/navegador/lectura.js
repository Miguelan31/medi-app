/**
 * Recorre todas las lecciones parte por parte y mide lo que las pruebas sin navegador no ven.
 * Uso: npm run build && node scripts/navegador/lectura.js [carpeta]
 * Necesita Playwright y Chromium en el equipo; no son dependencias de la app.
 */
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { servir } from '../cuadros/servidor.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const { servidor, direccion } = await servir(process.argv[2] ?? 'dist');
const LECCIONES = readdirSync(new URL('../../content/ginecologia-obstetricia/basico', import.meta.url));
/** 640 px equivale a un computador de 1280 px con la página al 200 %. */
const PANTALLAS = [
  { ancho: 1280, tema: 'dark' }, { ancho: 1280, tema: 'light' }, { ancho: 360, tema: 'light' }, { ancho: 360, tema: 'dark' },
  { ancho: 360, tema: 'light', letra: 200 }, { ancho: 640, tema: 'dark' },
];
let fallos = 0;
const comprobar = (nombre, bien, detalle = '') => {
  if (bien) return;
  fallos++;
  console.log('FALLA', nombre, JSON.stringify(detalle));
};

/** Lo que se ve mal en la pantalla actual. */
const revisar = () => {
  const mal = [];
  const raiz = document.documentElement;
  if (raiz.scrollWidth > innerWidth) mal.push(`se sale ${raiz.scrollWidth - innerWidth} px`);
  const hoja = document.querySelector('.hoja');
  for (const e of hoja.querySelectorAll('*')) {
    const { position } = getComputedStyle(e);
    if (position === 'sticky' || position === 'fixed') mal.push(`fijo: ${e.className}`);
    const caja = e.getBoundingClientRect();
    if (!e.closest('svg, .solo-lector, .figura, .cuadro') && caja.width && caja.right > hoja.getBoundingClientRect().right + 1) mal.push(`se sale ${e.className || e.tagName}`);
  }
  // Una cita que empieza renglón queda a la izquierda de la palabra a la que acompaña. Solo se admite si no caben juntas.
  for (const union of hoja.querySelectorAll('.cita-union')) {
    const cita = union.querySelector('.cita').getBoundingClientRect();
    const caja = union.getBoundingClientRect();
    if (cita.left < caja.left + 3 && caja.width < union.parentElement.getBoundingClientRect().width - 40) mal.push(`cita sola: ${union.textContent}`);
  }
  for (const c of hoja.querySelectorAll('.cita')) if (!c.closest('.cita-union, .rango-nombre')) mal.push(`cita sin palabra: ${c.textContent}`);
  for (const e of document.querySelectorAll('.lectura-pie a, .lectura-barra a, .lectura-barra button, .partes a')) {
    const { width, height } = e.getBoundingClientRect();
    if (width && (width < 43.5 || height < 43.5)) mal.push(`pequeño: ${e.textContent}`);
  }
  if (innerWidth < 900 && document.querySelector('.lectura-pie') && getComputedStyle(document.querySelector('.secciones')).visibility !== 'hidden') mal.push('se ve el menú');
  // En dos columnas, el texto y su dibujo empiezan a la misma altura.
  for (const t of hoja.querySelectorAll('.trozo-dos')) {
    const dibujo = t.querySelector('.ilustracion');
    if (getComputedStyle(dibujo).gridColumnStart === '2' && Math.abs(dibujo.getBoundingClientRect().top - t.getBoundingClientRect().top) > 1) mal.push('dibujo a otra altura');
  }
  return mal;
};

/** Baja con la rueda y compara, cuadro a cuadro, cuánto se mueve cada dibujo y cada texto. */
async function bajar(p) {
  await p.evaluate(() => {
    const piezas = [...document.querySelectorAll('.trozo > *')];
    window.__cuadros = [];
    window.__midiendo = true;
    const mirar = () => {
      window.__cuadros.push(piezas.map((e) => e.getBoundingClientRect().top + scrollY));
      if (window.__midiendo) requestAnimationFrame(mirar);
    };
    mirar();
  });
  const alto = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < alto; y += 500) { await p.mouse.wheel(0, 500); await p.waitForTimeout(16); }
  await p.waitForFunction(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2);
  await p.waitForTimeout(80);
  return p.evaluate(() => {
    window.__midiendo = false;
    const [primero, ...resto] = window.__cuadros;
    return { cuadros: resto.length, desvio: Math.max(0, ...resto.flatMap((c) => c.map((v, i) => Math.abs(v - primero[i])))) };
  });
}

async function recorrer(b, { ancho, tema, letra }) {
  const nombre = `${ancho} ${tema}${letra ? ` ${letra} %` : ''}`;
  const contexto = await b.newContext({ viewport: { width: ancho, height: 760 }, colorScheme: tema, serviceWorkers: 'block', reducedMotion: 'reduce' });
  const p = await contexto.newPage();
  p.on('pageerror', (e) => comprobar(`${nombre} error`, false, String(e)));
  await p.goto(`${direccion}#/hoy`);
  if (letra) await p.addStyleTag({ content: `html { font-size: ${letra}% }` });
  let cuadros = 0;
  for (const id of LECCIONES) {
    await p.evaluate((l) => { location.hash = `#/leccion/${l}`; }, id);
    await p.waitForSelector('.portada-avance[data-listo]');
    const total = await p.locator('.hoja .partes li').count();
    comprobar(`${nombre} ${id} portada`, (await p.locator('.lectura-pie .boton').textContent()) === 'Empezar a leer');
    comprobar(`${nombre} ${id} portada`, !(await p.evaluate(revisar)).length, await p.evaluate(revisar));
    for (let i = 1; i <= total; i++) {
      await p.locator('.lectura-pie .boton').last().click();
      await p.waitForFunction((t) => document.querySelector('.lectura-lugar')?.textContent === t, `Parte ${i} de ${total}`);
      await p.waitForTimeout(60);
      const lugar = `${nombre} ${id} ${i}`;
      comprobar(`${lugar} empieza arriba`, (await p.evaluate(() => scrollY)) === 0);
      const mal = await p.evaluate(revisar);
      comprobar(lugar, !mal.length, mal.slice(0, 4));
      const { cuadros: n, desvio } = await bajar(p);
      cuadros += n;
      comprobar(`${lugar} texto y dibujos a la vez`, desvio < 1, desvio);
      comprobar(`${lugar} leída`, (await p.locator('.tramos [data-leido]').count()) === i);
    }
    await p.locator('.lectura-pie .boton').last().click();
    await p.waitForSelector('.tema-completado');
    comprobar(`${nombre} ${id} fin`, !(await p.evaluate(revisar)).length, await p.evaluate(revisar));
  }
  await p.goBack();
  await p.waitForSelector('.lectura-lugar');
  console.log(`Listo: ${nombre}, ${LECCIONES.length} lecciones, ${cuadros} cuadros de desplazamiento`);
  await contexto.close();
}

const navegador = await chromium.launch();
const cola = [...PANTALLAS];
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let c = cola.shift(); c; c = cola.shift()) await recorrer(navegador, c);
}));
await navegador.close();
servidor.close();
console.log(fallos ? `${fallos} fallos` : 'Todo bien');
if (fallos) process.exitCode = 1;
