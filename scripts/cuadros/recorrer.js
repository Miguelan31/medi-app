/**
 * Prueba cuadro a cuadro de todas las animaciones, sobre una versión ya compilada.
 * Uso: VER_BORRADORES=1 npm run build && node scripts/cuadros/recorrer.js [carpeta] [repeticiones, de 0 a 1]
 * Necesita Playwright y Chromium instalados en el equipo; no son dependencias de la app.
 */
import { createRequire } from 'node:module';
import { availableParallelism } from 'node:os';
import { juzgar } from './juzgar.js';
import { medidor } from './medidor.js';
import { recorrerPractica } from './practica.js';
import { servir } from './servidor.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const [carpeta = 'dist', escala = '1'] = process.argv.slice(2);
const COMBINACIONES = [360, 1280].flatMap((ancho) => [1, 4].flatMap((cpu) => [true, false].map((vidrio) => ({ ancho, cpu, vidrio }))));
/** Veces por combinación: en total, 304 apartados, 104 lecciones, 104 fuentes y 104 gráficas y pestañas. */
const veces = (n) => Math.max(1, Math.round(n * Number(escala)));
const TOTAL = { apartados: veces(38), leccion: veces(13), partes: Math.max(4, veces(13)), fuentes: veces(13), graficas: veces(13), practica: veces(6) };

const { servidor, direccion } = await servir(carpeta);
const cuenta = {};
const motivos = {};
const errores = [];

async function recorrer({ ancho, cpu, vidrio }) {
  const navegador = await chromium.launch();
  const celular = ancho < 900;
  const contexto = await navegador.newContext({ viewport: { width: ancho, height: 760 }, hasTouch: celular, isMobile: celular, serviceWorkers: 'block' });
  const p = await contexto.newPage();
  p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => errores.push(String(e)));
  p.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
  await p.addInitScript(medidor);
  await p.goto(`${direccion}#/ajustes`);
  await p.waitForSelector('.interruptor input');
  if (!vidrio) await p.locator('.interruptor').click();
  // El interruptor puede quedar más abajo: sin volver arriba, Buscar estaría fuera de la pantalla.
  await p.evaluate(() => scrollTo(0, 0));
  await p.waitForTimeout(300);
  await (await contexto.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: cpu });

  const quieto = () => p.waitForFunction(() => window.__quieto());
  const espera = (ms) => p.waitForTimeout(ms);
  /** Toca un punto de la pantalla sin esperar a que nada termine, como haría una persona. */
  const tocar = async (selector) => {
    const c = await p.evaluate((s) => {
      const r = [...document.querySelectorAll(s)].find((e) => e.getClientRects().length)?.getBoundingClientRect();
      return r && { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }, selector);
    if (!c) throw new Error(`No está ${selector}`);
    if (celular) await p.touchscreen.tap(c.x, c.y);
    else await p.mouse.click(c.x, c.y);
  };
  const pulsar = async (selector) => {
    await p.locator(`${selector} >> visible=true`).first().evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await espera(60);
    await tocar(selector);
  };
  /** Ejecuta un cambio y juzga todo lo que se movió durante él. */
  const probar = async (grupo, hacer) => {
    await hacer();
    await espera(60);
    await quieto();
    const registros = await p.evaluate(() => window.__registros.splice(0));
    const fallos = registros.flatMap(juzgar);
    const c = (cuenta[grupo] ??= { cambios: 0, 'con fallo': 0, animaciones: 0, cuadros: 0 });
    c.cambios++;
    c.animaciones += registros.length;
    c.cuadros += registros.reduce((n, r) => n + r.cuadros.length + (r.despues?.length ?? 0), 0);
    if (!registros.length) fallos.push('no se animó nada');
    if (fallos.length) c['con fallo']++;
    for (const f of new Set(fallos)) motivos[`${grupo} · ${f}`] = (motivos[`${grupo} · ${f}`] ?? 0) + 1;
  };
  const llegar = async (hash, selector) => {
    await p.evaluate((h) => { location.hash = h; }, hash);
    await p.waitForSelector(selector);
    await espera(100);
    await quieto();
    await p.evaluate(() => window.__registros.splice(0));
  };

  const menu = ['hoy', 'temario', 'practica', 'repasar', 'progreso', 'ajustes', 'buscar'].map((s) => `.nav-enlace[href="#/${s}"]`);
  await llegar('#/hoy', '.hoy');
  let abierto = 0;
  /** Siempre otro apartado, unas veces hacia delante y otras hacia atrás. */
  const siguiente = (i) => menu[(abierto = (abierto + 1 + (i % 4)) % menu.length)];
  for (let i = 1; i <= TOTAL.apartados; i++) {
    const rapido = i % 3 === 0;
    await probar(rapido ? 'Apartados, toques rápidos' : 'Apartados', async () => {
      // El toque rápido corta la animación anterior en un punto distinto cada vez.
      if (rapido) for (const n of [1, 2]) { await tocar(siguiente(i + n)); await espera((i * 23 * n) % 190); }
      else await p.evaluate(() => window.__seguir('.indicador', 400));
      const destino = siguiente(i);
      await tocar(destino);
      await p.waitForFunction((s) => document.querySelector(s)?.hasAttribute('aria-current'), destino);
    });
  }

  const leccion = 'a[href="#/leccion/ciclo-menstrual"]';
  // En celular los temas salen al abrir su módulo; en computador ya están a la vista.
  await llegar('#/temario/basico/anatomia-fisiologia', '.temario');
  for (let i = 0; i < TOTAL.leccion; i++) {
    await probar('Lección, entrar y salir', async () => {
      await pulsar(leccion);
      await p.waitForSelector('.hoja');
      if (i % 4 !== 3) await quieto();
      await p.evaluate(() => { history.back(); });
      await p.waitForSelector('.temario');
    });
  }
  for (let i = 0; i < TOTAL.leccion; i++) {
    await probar('Preguntas y barra de acción', async () => {
      await p.evaluate(() => { location.hash = '#/leccion/ciclo-menstrual/fin'; });
      await p.waitForSelector('.hoja');
      await quieto();
      await p.evaluate(() => { location.hash = '#/leccion/ciclo-menstrual/preguntas'; });
      await p.waitForSelector('.tarjeta');
      await quieto();
      await pulsar('.barra-accion .boton');
      await p.waitForSelector('.tarjeta-respuesta');
      await quieto();
      await pulsar('.tarjeta-fuentes summary');
      await espera(60);
      await quieto();
      await pulsar('.barra-accion .boton');
      await p.waitForSelector('.tarjeta-respuesta', { state: 'detached' });
      await quieto();
      await p.evaluate(() => { history.go(-2); });
      await p.waitForSelector('.temario');
    });
  }

  await llegar('#/leccion/anatomia-pelvica-genital/leer/utero', '.hoja');
  for (let i = 0; i < TOTAL.partes; i++) {
    const rapido = i % 3 === 2;
    await probar(rapido ? 'Partes, toques rápidos' : 'Partes', async () => {
      // Desde el final de una parte larga: la que entra empieza arriba y la que sale no debe moverse de sitio.
      if (i % 2) await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
      await espera(80);
      const [ida, vuelta] = i % 4 < 2 ? ['.boton-principal', '.boton-secundario'] : ['.boton-secundario', '.boton-principal'];
      await tocar(`.lectura-pie ${ida}`);
      if (rapido) await espera((i * 23) % 190); else { await espera(60); await quieto(); }
      await tocar(`.lectura-pie ${vuelta}`);
      await p.waitForFunction(() => location.hash.endsWith('/utero') && document.querySelector('main h1')?.textContent === 'Útero');
    });
  }
  await probar('Tema completado, entrar y volver', async () => {
    await p.evaluate(() => { location.hash = '#/leccion/anatomia-pelvica-genital/fin'; });
    await p.waitForFunction(() => document.querySelector('main h1')?.textContent !== 'Útero');
    await quieto();
    await p.evaluate(() => { history.back(); });
    await p.waitForFunction(() => document.querySelector('main h1')?.textContent === 'Útero');
  });
  await llegar('#/leccion/ciclo-menstrual/leer/que-hace-cada-hormona', '.figura-detalles');
  for (let i = 0; i < TOTAL.fuentes; i++) {
    await probar('Fuentes, abrir y cerrar', async () => {
      await p.locator('.hoja .cita').nth(i % 6).evaluate((e) => { e.scrollIntoView({ block: 'center' }); });
      await espera(300);
      await p.locator('.hoja .cita').nth(i % 6).click();
      await p.waitForSelector('dialog[open]');
      // Una de cada cuatro se cierra a mitad de su entrada.
      if (i % 4 === 3) await espera(i * 12);
      else await p.waitForSelector('dialog[data-quieto]');
      if (i % 2) await p.keyboard.press('Escape');
      else await p.locator('dialog .boton').evaluate((e) => e.click());
      await p.waitForSelector('dialog', { state: 'detached' });
    });
  }
  for (let i = 0; i < TOTAL.fuentes; i++) {
    await probar('Desplegables', async () => {
      await pulsar('.figura-detalles summary');
      if (i % 3 === 2) { await espera(i * 9); await tocar('.figura-detalles summary'); }
    });
  }
  for (let i = 0; i < TOTAL.fuentes; i++) {
    await probar('Fuentes de la lección', async () => {
      await pulsar('.fuentes-plegable summary');
      if (i % 3 === 2) { await espera(i * 9); await tocar('.fuentes-plegable summary'); }
    });
  }
  await llegar('#/temario/basico', '.temario');
  for (let i = 0; i < TOTAL.fuentes; i++) {
    await probar(celular ? 'Módulo, entrar y salir' : 'Módulo, elegir', async () => {
      await pulsar(`.temario-lista li:nth-of-type(${1 + ((i + 1) % 3)}) .modulo`);
      if (!celular) return espera(60);
      await p.waitForSelector('.temario[data-modulo]');
      if (i % 3 !== 2) await quieto();
      await p.evaluate(() => { history.back(); });
      await p.waitForSelector('.temario:not([data-modulo])');
    });
  }
  // El Básico ya está completo: lo que falta por escribir se ve en el Intermedio.
  await llegar('#/temario/intermedio', '.adelante');
  for (let i = 0; i < TOTAL.fuentes; i++) {
    await probar('Más adelante', async () => {
      await pulsar('.adelante summary');
      if (i % 3 === 2) { await espera(i * 9); await tocar('.adelante summary'); }
    });
  }
  await llegar('#/leccion/ciclo-menstrual/leer/que-hace-cada-hormona', '.figura-detalles');
  for (let i = 0; i < TOTAL.graficas; i++) {
    if (i === Math.ceil(TOTAL.graficas / 2)) await llegar('#/temario/basico', '.temario');
    const enGrafica = i < TOTAL.graficas / 2;
    await probar('Gráficas y pestañas', async () => {
      if (enGrafica && i % 3 === 2) {
        await pulsar('.momentos label:nth-of-type(1)');
        await espera(400);
        await p.evaluate(() => window.__seguir('.g-linea', 400));
        return pulsar('.momentos label:nth-of-type(4)');
      }
      // Solo hay curvas en el primer caso y en los siguientes; se evita repetir la pestaña activa.
      await pulsar(`${enGrafica ? '.figura ' : ''}[role=tab][aria-selected=false]${enGrafica || i % 2 ? '' : ':last-child'}`);
    });
  }
  await recorrerPractica({ p, probar, pulsar, quieto, espera, llegar, veces: TOTAL.practica });
  console.log(`Listo: ${ancho} px, CPU ${cpu}x, vidrio ${vidrio ? 'sí' : 'no'}`);
  await navegador.close();
}

/** Varias a la vez para acabar antes, pero dejando un procesador libre: sin él se perderían cuadros. */
const cola = [...COMBINACIONES];
await Promise.all(Array.from({ length: Math.max(1, Math.min(3, availableParallelism() - 1)) }, async () => {
  for (let c = cola.shift(); c; c = cola.shift()) await recorrer(c);
}));
servidor.close();
console.table(cuenta);
console.table(motivos);
if (errores.length) console.log('Errores de consola:', [...new Set(errores)]);
if (errores.length || Object.values(cuenta).some((c) => c['con fallo'])) process.exitCode = 1;
