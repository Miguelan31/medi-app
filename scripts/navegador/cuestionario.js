/**
 * Prueba en un navegador real el cuestionario a medida, los tipos de Práctica, las variantes y que todo se refleje en Repasar y Progreso.
 * Uso: npm run build && node scripts/navegador/cuestionario.js [carpeta]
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
const contexto = await navegador.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'America/Bogota' });
await contexto.clock.setFixedTime(new Date('2026-03-10T15:00:00.000Z'));
/** Se añaden cuatro variantes a cada pregunta, para probarlas aunque el contenido aún no las tenga. */
await contexto.route('**/practica/*.json', async (ruta) => {
  const respuesta = await ruta.fetch();
  const banco = await respuesta.json();
  for (const q of banco.preguntas) {
    q.variantes = [1, 2, 3, 4].map((n) => ({ id: `v${n}`, tipo: 'caso', enunciado: `[v${n}] ${q.enunciado}`, opciones: q.opciones }));
  }
  await ruta.fulfill({ response: respuesta, json: banco });
});
const p = await contexto.newPage();
p.setDefaultTimeout(6000);
p.on('pageerror', (e) => errores.push(String(e)));

const ir = async (ruta) => { await p.evaluate((r) => { location.hash = r; }, `#/${ruta}`); await p.waitForTimeout(250); };
const texto = (s) => p.locator(s).first().innerText();
const base = () => p.evaluate(() => new Promise((listo) => {
  const pide = indexedDB.open('medi-app');
  pide.onsuccess = () => {
    const tx = pide.result.transaction(['actividad', 'intentos', 'repasos']);
    const salida = {};
    for (const a of ['actividad', 'intentos', 'repasos']) tx.objectStore(a).getAll().onsuccess = (e) => (salida[a] = e.target.result);
    tx.oncomplete = () => { pide.result.close(); listo(salida); };
  };
}));
const correctas = new Map();
p.on('response', async (r) => {
  if (!r.url().includes('/practica/')) return;
  for (const q of (await r.json()).preguntas) correctas.set(q.enunciado, q.opciones.find((o) => o.correcta).texto);
});
const enunciados = [];
/** Responde lo que esté en pantalla, de Práctica o de memoria. */
async function responder(bien) {
  if (await p.locator('.opcion').count()) {
    const enunciado = (await texto('main h2')).trim();
    enunciados.push(enunciado);
    const clave = [...correctas.keys()].find((k) => enunciado.endsWith(k.trim()));
    const opciones = p.locator('.opcion');
    const textos = (await opciones.allInnerTexts()).map((t) => t.trim());
    const buena = textos.findIndex((t) => t.includes(correctas.get(clave)));
    await opciones.nth(bien ? buena : (buena + 1) % textos.length).click();
    await p.locator('.barra-accion .boton').click();
    await p.waitForSelector('.correccion');
    await p.locator('.barra-accion .boton').click();
  } else {
    await p.getByRole('button', { name: 'Ver respuesta' }).click();
    if (await p.getByRole('button', { name: /^Bien/ }).count()) await p.getByRole('button', { name: bien ? /^Bien/ : /^Otra vez/ }).click();
    else await p.locator('.barra-accion .boton').click();
  }
  await p.waitForTimeout(120);
}

await p.goto(`${direccion}#/practica`);
await p.waitForSelector('.practica-panel');
comprobar('todos los temas, con el botón listo', /Empezar 10 preguntas/.test(await texto('.practica-empezar > .boton-principal')));
await p.locator('.practica-modulo .casilla input').first().uncheck();
const total = await texto('.practica-empezar > .boton-principal');
await p.locator('.practica-modulo summary strong').first().click();
await p.waitForSelector('.practica-modulo details[open]');
comprobar('tocar el nombre despliega y no marca nada', !(await p.locator('.practica-modulo > .casilla input').first().isChecked()) && total === (await texto('.practica-empezar > .boton-principal')));
await p.locator('.practica-modulo details .casilla input').first().check();
for (const m of await p.locator('.practica-modulo > .casilla input').all().then((l) => l.slice(1))) await m.uncheck();
comprobar('un solo tema del módulo lo deja a medias', await p.locator('.practica-modulo .casilla input').first().evaluate((e) => e.indeterminate));
const cuentas = (await p.locator('.casilla-cuenta').allInnerTexts()).map((t) => parseInt(t, 10));
comprobar('fallaste empieza en cero y no se puede elegir', cuentas[3] === 0 && (await p.locator('.casilla-tipo input').nth(3).isDisabled()), cuentas);
comprobar('un tipo sin preguntas no deja ver el control del navegador', (await p.locator('.casilla-tipo input').nth(3).evaluate((x) => getComputedStyle(x).opacity)) === '0');
await p.locator('.casilla-tipo input').nth(1).check();
await p.locator('.ficha', { hasText: 'Personalizado' }).click();
await p.locator('dialog .numero-valor').fill('6');
await p.locator('dialog .boton-principal').click();
await p.waitForSelector('dialog', { state: 'detached' });
comprobar('el número propio llega al botón', /Empezar 6 preguntas/.test(await texto('.practica-empezar > .boton-principal')));
await p.locator('.practica-empezar > .boton-principal').click();
await p.waitForSelector('.opcion');
for (let i = 0; i < 6; i++) await responder(i === 5);
let bd = await base();
comprobar('la actividad del día cuenta las 6 y su acierto', bd.actividad.length === 1 && bd.actividad[0].preguntas === 6 && bd.actividad[0].aciertos === 1, bd.actividad);
comprobar('al pedir casos salieron versiones de caso', bd.intentos.every((i) => i.versiones?.length === 1), bd.intentos);

await ir('repasar');
const fila = p.locator('.memoria-tema').first();
comprobar('el tema fallado sale primero, con su frase', /Te cuesta/.test(await fila.innerText()), await fila.innerText());
await fila.click();
await p.locator('dialog .numero-valor').fill('8');
comprobar('dice qué va a incluir', /Las que fallaste/.test(await texto('.medida-mezcla')), await texto('.medida-mezcla'));
const antes = enunciados.length;
await p.locator('dialog .boton-principal').click();
await p.waitForSelector('.sesion .barra-accion');
for (let i = 0; i < 8; i++) await responder(true);
await p.waitForSelector('.repaso-fin');
const fin = await texto('.repaso-fin');
comprobar('el final dice los aciertos y lo que cambió', /Acertaste 8 de 8/.test(fin) && /Te cuesta → /.test(fin), fin);
const primeros = new Set(enunciados.slice(0, antes));
comprobar('ningún enunciado se repitió', enunciados.slice(antes).every((e) => !primeros.has(e)), enunciados);
bd = await base();
comprobar('la actividad suma las 8', bd.actividad[0].preguntas === 14 && bd.actividad[0].aciertos === 9, bd.actividad);

await p.getByRole('button', { name: 'Otro cuestionario de este tema' }).click();
await p.locator('dialog .numero-valor').fill('1');
await p.locator('dialog .boton-principal').click();
await p.waitForSelector('.repaso-fin', { state: 'detached' });
await responder(false);
await responder(true); // La fallada, una vez más: no se guarda.
await p.waitForSelector('.repaso-fin');
comprobar('otro cuestionario, desde el resultado', /Acertaste 0 de 1/.test(await texto('.repaso-fin')));
comprobar('la vuelta de práctica no cuenta', (await base()).actividad[0].preguntas === 15);

await ir('progreso');
comprobar('Semana: un día y 15 preguntas', /estudiaste 1 día/.test(await texto('main')) && /Preguntas esta semana\s+15/.test(await texto('main')), await texto('main'));
bd = await base();
await p.getByRole('tab', { name: 'Memoria' }).click();
await p.waitForTimeout(200);
comprobar('Memoria: los tres grupos suman lo respondido', (await p.locator('.progreso-leyenda dd').allInnerTexts()).reduce((n, t) => n + Number(t), 0) === bd.repasos.length);
await p.locator('.memoria-tema').first().click();
await p.locator('dialog .numero-valor').fill('2');
await p.locator('dialog .boton-principal').click();
await p.waitForSelector('.sesion .barra-accion');
for (let i = 0; i < 2; i++) await responder(true);
await p.getByRole('link', { name: 'Volver a Progreso' }).click();
await p.waitForTimeout(250);
comprobar('vuelve a Progreso, en la misma pestaña', (await p.getByRole('tab', { name: 'Memoria' }).getAttribute('aria-selected')) === 'true');
await ir('repasar');
comprobar('sin nada para hoy, lo dice y propone algo', /Hoy no te toca nada[^]*Mañana te toca/.test(await texto('.repasar-hoy')), await texto('.repasar-hoy'));
comprobar('sin errores de JavaScript', !errores.length, errores);
await navegador.close();
servidor.close();
if (fallos) process.exitCode = 1;
