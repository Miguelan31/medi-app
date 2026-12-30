/**
 * Prueba en un navegador real la vuelta a Hoy tras 10 minutos fuera y "Sigue donde estabas".
 * Uso: npm run build && node scripts/navegador/regreso.js [carpeta]
 * Necesita Playwright y Chromium instalados en el equipo; no son dependencias de la app.
 */
import { createRequire } from 'node:module';
import { servir } from '../cuadros/servidor.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const { servidor, direccion } = await servir(process.argv[2] ?? 'dist');
const navegador = await chromium.launch();
let fallos = 0;
const comprobar = (nombre, bien, dato = '') => {
  if (!bien) fallos++;
  console.log(bien ? 'bien ' : 'FALLA', nombre, bien ? '' : JSON.stringify(dato));
};
const errores = [];
const MIN = 60_000;
let hora = Date.parse('2026-03-10T15:00:00.000Z');
const contexto = await navegador.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: 'block' });
await contexto.clock.setFixedTime(hora);
const nueva = async (ruta) => {
  const p = await contexto.newPage();
  p.setDefaultTimeout(6000);
  p.on('pageerror', (e) => errores.push(String(e)));
  // La pestaña se oculta y vuelve cuando lo diga la prueba.
  await p.addInitScript(() => {
    let oculta = false;
    Object.defineProperty(document, 'hidden', { get: () => oculta });
    Object.defineProperty(document, 'visibilityState', { get: () => (oculta ? 'hidden' : 'visible') });
    window.__ver = (si) => { oculta = !si; document.dispatchEvent(new Event('visibilitychange')); };
  });
  await p.goto(`${direccion}${ruta}`);
  await p.waitForSelector('main h1');
  await p.waitForTimeout(500);
  return p;
};
const salirPor = async (p, minutos) => {
  await p.evaluate(() => window.__ver(false));
  hora += minutos * MIN;
  await contexto.clock.setFixedTime(hora);
  await p.evaluate(() => window.__ver(true));
  await p.waitForTimeout(900);
};
const lugar = (p) => p.evaluate(() => location.hash);
const tarjeta = (p) => p.locator('.hoy-texto').innerText();

const PARTE = '#/leccion/ciclo-menstrual/leer/parametros-normales-segun-figo';
let p = await nueva(PARTE);
await p.evaluate(() => scrollTo(0, 700));
await p.waitForTimeout(500);
await salirPor(p, 9);
comprobar('a los 9 minutos sigue donde estaba', (await lugar(p)) === PARTE && (await p.evaluate(() => scrollY)) === 700);
await salirPor(p, 10);
comprobar('a los 10 minutos empieza en Hoy', (await lugar(p)) === '#/hoy' && (await p.locator('main h1').innerText()) === 'Hoy');
comprobar('y dice dónde estaba', /Sigue donde estabas\s+Ciclo menstrual\s+Parte 6 de 8: Parámetros normales según FIGO/.test(await tarjeta(p)), await tarjeta(p));
await p.getByRole('link', { name: 'Seguir', exact: true }).click();
await p.waitForTimeout(900);
comprobar('Seguir vuelve a la misma parte y altura', (await lugar(p)) === PARTE && Math.abs((await p.evaluate(() => scrollY)) - 700) < 3, await p.evaluate(() => scrollY));
await p.evaluate(() => { location.hash = '#/hoy'; });
await p.waitForTimeout(700);
comprobar('después, Hoy es el de siempre', !/Sigue donde estabas/.test(await tarjeta(p)));

// Con una hoja abierta.
await p.evaluate((h) => { location.hash = h; }, PARTE);
await p.waitForTimeout(700);
await p.getByRole('button', { name: 'Índice' }).click();
await p.waitForSelector('dialog[data-quieto]');
await salirPor(p, 15);
await p.waitForTimeout(600);
comprobar('una hoja abierta se cierra y también va a Hoy', !(await p.locator('dialog').count()) && (await lugar(p)) === '#/hoy');
await p.goBack();
await p.waitForTimeout(700);
comprobar('Atrás también devuelve a la parte', (await lugar(p)) === PARTE, await lugar(p));

// Una práctica a medias, y la app cerrada por el sistema.
await p.evaluate(() => { location.hash = '#/practica'; });
await p.locator('.practica-empezar > .boton-principal').click();
await p.waitForSelector('.opcion');
await p.locator('.opcion').first().click();
await p.locator('.barra-accion .boton').click();
await p.waitForSelector('.correccion');
await p.locator('.barra-accion .boton').click();
await p.waitForTimeout(700);
const enunciado = await p.locator('main h2').first().innerText();
await p.evaluate(() => window.__ver(false));
await p.close();
hora += 40 * MIN;
await contexto.clock.setFixedTime(hora);
p = await nueva('');
comprobar('si el sistema cerró la app, Hoy lo ofrece igual', /Tu práctica\s+Pregunta 2 de 10/.test(await tarjeta(p)), await tarjeta(p));
await p.getByRole('link', { name: 'Seguir', exact: true }).click();
await p.waitForSelector('.opcion');
comprobar('y sigue en la misma pregunta', (await p.locator('main h2').first().innerText()) === enunciado);
await p.evaluate(() => window.__ver(false));
await p.close();
hora += 40 * MIN;
await contexto.clock.setFixedTime(hora);
p = await nueva('#/practica/preguntas');
comprobar('si el navegador restaura esa dirección, empieza en Hoy', (await lugar(p)) === '#/hoy' && /Tu práctica/.test(await tarjeta(p)), await lugar(p));
await p.close();
p = await nueva('#/progreso');
comprobar('un enlace a otra pantalla se respeta', (await lugar(p)) === '#/progreso');
comprobar('sin errores de JavaScript', !errores.length, errores);
await navegador.close();
servidor.close();
if (fallos) process.exitCode = 1;
