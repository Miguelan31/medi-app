/**
 * Mide en el navegador el espacio que queda encima y debajo del dibujo real de cada portada, no de su lienzo.
 * Uso: npm run build && node scripts/centrado.js [carpeta]
 * Necesita Playwright y Chromium en el equipo; no son dependencias de la app.
 */
import { createRequire } from 'node:module';
import { leerTemarios } from './lecciones.ts';
import { servir } from './cuadros/servidor.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const { servidor, direccion } = await servir(process.argv[2] ?? 'dist');
const temario = leerTemarios('content');
const navegador = await chromium.launch();
const filas = [];
/** Diferencia máxima entre arriba y abajo, en píxeles. En Hoy no se exige: ahí manda el rótulo. */
const MAXIMA = 1;

const medir = (s) => [...document.querySelectorAll(s)].map((caja) => {
  const c = caja.getBoundingClientRect();
  const trazos = [...caja.querySelectorAll('.dibujo path')].map((t) => t.getBoundingClientRect());
  const dos = (n) => Math.round(n * 100) / 100;
  return {
    arriba: dos(Math.min(...trazos.map((t) => t.top)) - c.top), abajo: dos(c.bottom - Math.max(...trazos.map((t) => t.bottom))),
    izquierda: dos(Math.min(...trazos.map((t) => t.left)) - c.left - c.width * 0.1), derecha: dos(c.right - Math.max(...trazos.map((t) => t.right))),
    marco: caja.querySelector('.marco-dorado') ? 'sí' : 'no',
  };
});

for (const ancho of [360, 768, 1280]) {
  for (const dorado of [0, 50, 100]) {
    const pagina = await (await navegador.newContext({ viewport: { width: ancho, height: 800 }, serviceWorkers: 'block' })).newPage();
    await pagina.goto(`${direccion}#/hoy`);
    await pagina.waitForSelector('.lomo');
    // Se dan por completadas las primeras lecciones de cada nivel.
    const hechas = ['basico', 'intermedio', 'avanzado'].flatMap((nivel) => {
      const previstas = temario.filter((l) => l.nivel === nivel);
      return previstas.slice(0, Math.round((previstas.length * dorado) / 100)).map((l) => l.id);
    });
    await pagina.evaluate((ids) => new Promise((listo) => {
      indexedDB.open('medi-app').onsuccess = ({ target: { result: bd } }) => {
        const tx = bd.transaction('lecturas', 'readwrite');
        for (const leccion of ids) tx.objectStore('lecturas').put({ leccion, seccion: 'x', dentro: 0, terminada: true, fecha: '2026-01-01' });
        tx.oncomplete = () => { bd.close(); listo(); };
      };
    }), hechas);
    for (const [pantalla, ruta, selector] of [['Hoy', 'hoy', '.tomo'], ['Hoy, lomos', 'hoy', '.lomo'], ['Temario', 'temario/avanzado', '.tomo'], ['Progreso', 'progreso', '.tomo']]) {
      await pagina.goto(`${direccion}#/${ruta}`);
      await pagina.reload();
      await pagina.waitForSelector(selector);
      await pagina.waitForTimeout(150);
      const medidas = await pagina.evaluate(medir, selector);
      for (const m of pantalla === 'Progreso' ? medidas.slice(0, 1) : medidas) {
        const exige = pantalla === 'Temario' || pantalla === 'Progreso';
        filas.push({ pantalla, ancho, dorado, ...m, bien: !exige || Math.abs(m.arriba - m.abajo) <= MAXIMA });
      }
    }
    await pagina.context().close();
  }
}
await navegador.close();
servidor.close();
console.table(filas);
if (filas.some((f) => !f.bien)) process.exitCode = 1;
