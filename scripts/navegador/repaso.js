/**
 * Prueba en un navegador real lo que Node no puede: la migración del repaso, su fallo a mitad y dos pestañas a la vez.
 * Uso: npm run build && node scripts/navegador/repaso.js [carpeta]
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

const LECCION = 'ciclo-menstrual';
const FECHA = '2026-03-01T15:00:00.000Z';
const HOY = new Date('2026-03-10T15:00:00.000Z');
const PREVIOS = {
  recuerdos: ['contar-ciclo', 'fases-paralelas', 'freno-acelerador'].map((p, i) => ({ id: `${LECCION}/${p}`, leccion: LECCION, materia: 'ginecologia-obstetricia', recordada: i > 0, fecha: FECHA })),
  lecturas: [{ leccion: LECCION, seccion: 'fuentes', dentro: 0, terminada: true, fecha: FECHA }],
  ajustes: [{ clave: 'completado-al-leer', valor: 'si' }],
};

/** Deja la base como la versión 3, sin abrir la app. */
const prepararV3 = (p) => p.evaluate((previos) => new Promise((listo, mal) => {
  const pide = indexedDB.open('medi-app', 3);
  pide.onupgradeneeded = () => {
    const bd = pide.result;
    bd.createObjectStore('recuerdos', { keyPath: 'id' }).createIndex('materia', 'materia');
    bd.createObjectStore('ajustes', { keyPath: 'clave' });
    bd.createObjectStore('lecturas', { keyPath: 'leccion' });
    bd.createObjectStore('intentos', { keyPath: 'id' });
    bd.createObjectStore('sesiones', { keyPath: 'id' });
    for (const [almacen, filas] of Object.entries(previos)) for (const f of filas) pide.transaction.objectStore(almacen).put(f);
  };
  pide.onsuccess = () => { pide.result.close(); listo(); };
  pide.onerror = () => mal(pide.error);
}), PREVIOS);

/** Lo que hay en la base, sin cambiar su versión. */
const leer = (p) => p.evaluate(() => new Promise((listo) => {
  const pide = indexedDB.open('medi-app');
  pide.onsuccess = () => {
    const bd = pide.result;
    const almacenes = [...bd.objectStoreNames];
    const salida = { version: bd.version };
    const tx = almacenes.length && bd.transaction(almacenes);
    for (const a of almacenes) tx.objectStore(a).getAll().onsuccess = (e) => (salida[a] = e.target.result);
    if (tx) tx.oncomplete = () => { bd.close(); listo(salida); };
    else { bd.close(); listo(salida); }
  };
}));

async function contexto() {
  const c = await navegador.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: 'block' });
  await c.clock.setFixedTime(HOY);
  // Una página del mismo origen que no abre la app.
  const p = await c.newPage();
  await p.goto(`${direccion}icono-un-color.svg`);
  return { c, p };
}
const abrir = async (p, ruta) => {
  await p.goto(`${direccion}#/${ruta}`);
  await p.waitForSelector('main h1');
  await p.waitForTimeout(500);
};
/** Hace que falle el segundo `put` en el almacén nuevo, a mitad de la migración. */
const romper = () => {
  const { put } = IDBObjectStore.prototype;
  let veces = 0;
  IDBObjectStore.prototype.put = function (...datos) {
    if (this.name === 'repasos' && ++veces === 2) throw new Error('fallo de prueba');
    return put.apply(this, datos);
  };
};

async function migracion() {
  const { c, p } = await contexto();
  await prepararV3(p);
  await abrir(p, 'hoy');
  const bd = await leer(p);
  const ordenar = (filas) => JSON.stringify(filas.map(({ completada: _, ...f }) => f).toSorted((x, y) => (x.id > y.id ? 1 : -1)));
  comprobar('migra y conserva lo anterior', bd.version === 5 && Object.entries(PREVIOS).every(([a, f]) => ordenar(bd[a]) === ordenar(f)), bd);
  comprobar('la actividad y el día completado salen de lo guardado', JSON.stringify(bd.actividad) === '[{"dia":"2026-03-01","preguntas":3,"aciertos":2,"partes":0}]' && bd.lecturas[0].completada === '2026-03-01', bd);
  comprobar('un repaso por respuesta', bd.repasos.length === 3 && bd.repasos.find((r) => r.id === `memoria/${LECCION}/contar-ciclo`)?.nota === 1, bd.repasos);
  comprobar('Hoy propone los repasos', (await p.locator('.hoy-texto h2').textContent()) === '3 repasos');
  await p.reload();
  await p.waitForSelector('.hoy-texto h2');
  comprobar('abrir otra vez no duplica', (await leer(p)).repasos.length === 3);
  await abrir(p, `leccion/${LECCION}/leer/idea-central`);
  await p.waitForTimeout(700);
  const abierta = await leer(p);
  comprobar('abrir un tema ya completado no cuenta sus partes como leídas hoy', abierta.lecturas[0].vistos?.length > 1 && abierta.lecturas[0].completada === '2026-03-01' && abierta.actividad.every((a) => a.partes === 0), abierta);
  await c.close();
}

async function migracionRota() {
  const { c, p } = await contexto();
  await prepararV3(p);
  const antes = await leer(p);
  const rota = await c.newPage();
  await rota.addInitScript(romper);
  await abrir(rota, 'hoy');
  comprobar('si falla a mitad, la base queda como estaba', JSON.stringify(await leer(rota)) === JSON.stringify(antes));
  comprobar('y la app abre con los datos', (await rota.locator('.hoy-texto h2').textContent()) === '3 repasos' && (await rota.locator('.hoy').textContent()).includes('1 de '));
  await abrir(rota, `leccion/${LECCION}/preguntas`);
  await rota.getByRole('button', { name: 'Ver respuesta' }).click();
  await rota.getByRole('button', { name: /^Bien/ }).click();
  await rota.waitForTimeout(400);
  comprobar('responder sigue guardando', (await leer(rota)).recuerdos.find((r) => r.id === `${LECCION}/contar-ciclo`)?.recordada === true);
  await rota.close();
  const sana = await c.newPage();
  await abrir(sana, 'hoy');
  const bd = await leer(sana);
  comprobar('al volver a abrirla, migra', bd.version === 5 && bd.repasos.length === 3 && bd.repasos.every((r) => r.nota === 3), bd);
  await c.close();

  const nuevo = await contexto();
  await nuevo.p.close();
  const sola = await nuevo.c.newPage();
  await sola.addInitScript(() => { IDBDatabase.prototype.createObjectStore = () => { throw new Error('fallo de prueba'); }; });
  await abrir(sola, 'hoy');
  comprobar('sin datos previos no deja una base a medias', (await sola.evaluate(() => indexedDB.databases())).length === 0);
  await nuevo.c.close();
}

async function dosPestanas() {
  const { c, p } = await contexto();
  await prepararV3(p);
  const [a, b] = [await c.newPage(), await c.newPage()];
  for (const x of [a, b]) {
    await abrir(x, 'repasar/preguntas');
    await x.waitForSelector('.tarjeta h2');
    await x.getByRole('button', { name: 'Ver respuesta' }).click();
  }
  const pregunta = await a.locator('.tarjeta h2').textContent();
  comprobar('las dos pestañas muestran la misma', pregunta === (await b.locator('.tarjeta h2').textContent()));
  const responder = async (x, nota) => { await x.getByRole('button', { name: nota }).click(); await x.waitForTimeout(400); };
  const fila = async () => (await leer(a)).repasos.filter((r) => r.ultimo === '2026-03-10');
  await responder(a, /^Bien/);
  const [primera] = await fila();
  await responder(b, /^Fácil/);
  const [segunda, ...mas] = await fila();
  comprobar('acertarla en la otra no cambia la fecha ni cuenta dos veces', !mas.length && segunda.vence === primera.vence && segunda.veces === primera.veces && segunda.tocaba, segunda);
  // La siguiente: una la acierta y la otra la falla.
  for (const x of [a, b]) await x.getByRole('button', { name: 'Ver respuesta' }).click();
  await responder(a, /^Bien/);
  await responder(b, /^Otra vez/);
  comprobar('fallarla en la otra la deja para mañana', (await fila()).some((r) => r.nota === 1 && r.vence === '2026-03-11'), await fila());
  comprobar('sin filas de más', (await leer(a)).repasos.length === 3);
  await c.close();
}

await Promise.all([migracion(), migracionRota(), dosPestanas()]);
await navegador.close();
servidor.close();
if (fallos) process.exitCode = 1;
