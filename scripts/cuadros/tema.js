/**
 * Comprueba cuadro a cuadro que ni el arranque ni el cambio entre claro y oscuro destellan.
 * Uso: npm run build && node scripts/cuadros/tema.js [carpeta]
 * Necesita Playwright y Chromium en el equipo; no son dependencias de la app.
 */
import { createRequire } from 'node:module';
import { servir } from './servidor.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const { servidor, direccion } = await servir(process.argv[2] ?? 'dist');
const navegador = await chromium.launch();
/** Diferencia de luz, de 0 a 255, que ya se vería como un parpadeo. */
const MARGEN = 4;
const filas = [];

/** En cada cuadro, lo visible que está la pantalla que se va. Si vuelve a subir, reaparece: es un destello (docs/errores.md). */
const vigilar = () => {
  window.__vieja = [];
  const mirar = () => {
    const raiz = document.documentElement;
    const capa = getComputedStyle(raiz, '::view-transition-old(root)');
    if (raiz.dataset.fundido !== undefined && capa.animationName !== 'none') window.__vieja.push(Number(capa.opacity));
    requestAnimationFrame(mirar);
  };
  requestAnimationFrame(mirar); // Al empezar todavía no existe la página.
};
const sinVolver = (v) => v.length > 3 && v.every((n, i) => !i || n <= v[i - 1] + 0.01);

/** Graba lo que el navegador pinta mientras ocurre `hacer` y devuelve la luz media de cada cuadro. */
async function grabar(pagina, medidora, hacer, espera) {
  const sesion = await pagina.context().newCDPSession(pagina);
  const cuadros = [];
  sesion.on('Page.screencastFrame', ({ data, sessionId, metadata }) => {
    cuadros.push({ data, hora: metadata.timestamp });
    sesion.send('Page.screencastFrameAck', { sessionId }).catch(() => undefined);
  });
  await sesion.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 });
  await pagina.waitForTimeout(150);
  await hacer();
  await pagina.waitForTimeout(espera);
  await sesion.send('Page.stopScreencast');
  await sesion.detach();
  return medidora.evaluate(async (lista) => {
    const lienzo = document.createElement('canvas');
    lienzo.width = lienzo.height = 16;
    const c = lienzo.getContext('2d', { willReadFrequently: true });
    const luces = [];
    for (const datos of lista) {
      const imagen = new Image();
      imagen.src = `data:image/png;base64,${datos}`;
      await imagen.decode();
      c.drawImage(imagen, 0, 0, 16, 16);
      const p = c.getImageData(0, 0, 16, 16).data;
      let suma = 0;
      for (let i = 0; i < p.length; i += 4) suma += 0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2];
      luces.push(suma / 256);
    }
    return luces;
  }, cuadros.sort((a, b) => a.hora - b.hora).map((c) => c.data)); // Pueden llegar en otro orden.
}

async function recorrer({ ancho, vidrio, cpu }) {
  const contexto = await navegador.newContext({ viewport: { width: ancho, height: 760 }, isMobile: ancho < 900, hasTouch: ancho < 900, serviceWorkers: 'block' });
  const medidora = await contexto.newPage();
  const pagina = await contexto.newPage();
  const nombre = `${ancho} px, CPU ${cpu}x, vidrio ${vidrio ? 'sí' : 'no'}`;
  const anotar = (prueba, luces, bien) => filas.push({ caso: nombre, prueba, cuadros: luces.length, bien });
  const elegir = (id) => pagina.locator(`.apariencia input[value='${id}']`).check({ force: true });
  await pagina.addInitScript(vigilar);
  await pagina.goto(`${direccion}#/progreso`);
  await pagina.waitForSelector('.apariencia');
  if (!vidrio) await pagina.locator('.interruptor').click();
  await (await contexto.newCDPSession(pagina)).send('Emulation.setCPUThrottlingRate', { rate: cpu });
  for (const [elegida, sistema] of [['oscuro', 'light'], ['claro', 'dark'], ['automatico', 'dark'], ['automatico', 'light']]) {
    await pagina.emulateMedia({ colorScheme: sistema });
    await pagina.waitForTimeout(500);
    // Primero se coloca el selector a la vista: desplazar también cambia la luz de la pantalla.
    await pagina.locator('.apariencia').evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await pagina.waitForTimeout(200);
    const oscuro = elegida === 'oscuro' || (elegida === 'automatico' && sistema === 'dark');
    // El cambio: la luz va de un modo al otro sin retroceder ni pasarse.
    const cambio = await grabar(pagina, medidora, () => elegir(elegida), 700);
    const vieja = await pagina.evaluate(() => window.__vieja);
    const sentido = Math.sign(cambio.at(-1) - cambio[0]);
    anotar(`cambiar a ${elegida}`, cambio, cambio.every((v, i) => !i || (v - cambio[i - 1]) * sentido >= -MARGEN) && (cambio.length < 5 || sinVolver(vieja)));
    // El arranque: ningún cuadro se parece al otro modo.
    const arranque = await grabar(pagina, medidora, () => pagina.reload(), 700);
    await pagina.waitForSelector('.apariencia');
    anotar(`abrir en ${elegida}, sistema ${sistema === 'dark' ? 'oscuro' : 'claro'}`, arranque, arranque.length > 1 && arranque.every((v) => (oscuro ? v < 110 : v > 150)));
  }
  // En Automático sigue al sistema sin recargar.
  const sigue = await grabar(pagina, medidora, () => pagina.emulateMedia({ colorScheme: 'dark' }), 700);
  anotar('el sistema pasa a oscuro', sigue, sigue.at(-1) < 110 && sigue.every((v, i) => !i || v - sigue[i - 1] <= MARGEN));
  await contexto.close();
}

const cola = [360, 1280].flatMap((ancho) => [true, false].map((vidrio) => ({ ancho, vidrio, cpu: vidrio ? 4 : 1 })));
await Promise.all([0, 1].map(async () => {
  for (let c = cola.shift(); c; c = cola.shift()) await recorrer(c);
}));
await navegador.close();
servidor.close();
console.table(filas);
if (filas.some((f) => !f.bien)) process.exitCode = 1;
