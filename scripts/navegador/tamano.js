/**
 * Al abrir y cerrar un tema, la pantalla que sale conserva su tamaño y su sitio (docs/errores.md).
 * Uso: node scripts/navegador/tamano.js [dist]. Necesita Playwright y Chromium.
 */
import { createRequire } from 'node:module';
import { servir } from '../cuadros/servidor.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const { servidor, direccion } = await servir(process.argv[2] ?? 'dist');
const navegador = await chromium.launch();
const PASOS = ['#/leccion/ciclo-menstrual', '#/temario', '#/leccion/ciclo-menstrual', '#/hoy', '#/progreso'];
let fallos = 0;

/** Detiene la transición en su primer cuadro y mide la captura que sale. */
const medir = (hash) => new Promise((listo) => {
  const pagina = document.querySelector('.pagina').getBoundingClientRect();
  const original = document.startViewTransition.bind(document);
  document.startViewTransition = (cambiar) => {
    document.startViewTransition = original;
    const t = original(cambiar);
    void t.ready.then(() => {
      const raiz = document.documentElement;
      const vieja = getComputedStyle(raiz, '::view-transition-old(pagina)');
      const grupo = new DOMMatrix(getComputedStyle(raiz, '::view-transition-group(pagina)').transform);
      const x = grupo.e + Number.parseFloat(vieja.translate);
      listo({ ancho: Number.parseFloat(vieja.width) - pagina.width, x: (Number.isNaN(x) ? grupo.e : x) - pagina.x });
    });
    return t;
  };
  location.hash = hash;
});

for (const ancho of [390, 1000, 1280, 2504]) {
  const p = await (await navegador.newContext({ viewport: { width: ancho, height: 900 }, serviceWorkers: 'block' })).newPage();
  await p.goto(`${direccion}#/temario`);
  await p.waitForTimeout(1500);
  for (const hash of PASOS) {
    const { ancho: a, x } = await p.evaluate(medir, hash);
    await p.waitForTimeout(500);
    if (Math.abs(a) <= 1 && Math.abs(x) <= 1) continue;
    fallos++;
    console.log(`FALLA ${ancho} px, hacia ${hash}: la pantalla que sale cambia ${Math.round(a)} px de ancho y ${Math.round(x)} px de sitio`);
  }
}
console.log(fallos ? `${fallos} fallos` : 'Todo bien: ninguna pantalla cambia de tamaño al salir');
await navegador.close();
servidor.close();
process.exitCode = fallos ? 1 : 0;
