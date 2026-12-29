/** Práctica: la hoja de cantidad y el recorrido completo, con su salida. Después, las pestañas de Progreso y la hoja del cuestionario. Necesita un banco: `VER_BORRADORES=1 npm run build`. */
export async function recorrerPractica({ p, probar, pulsar, quieto, espera, llegar, veces }) {
  await llegar('#/practica', '.practica-panel');
  if (!(await p.locator('.practica-modulo').count())) return void console.log('Práctica: sin preguntas en esta versión, no se prueba.');
  for (let i = 0; i < veces; i++) {
    await probar('Práctica, desplegar un módulo', async () => {
      await pulsar('.modulo-temas summary');
      if (i % 3 === 2) { await espera(i * 9); await pulsar('.modulo-temas summary'); }
    });
    await probar('Práctica, hoja de cantidad', async () => {
      await pulsar('.ficha-ancha');
      await p.waitForSelector('dialog[open]');
      if (i % 4 === 3) await espera(i * 12);
      else await p.waitForSelector('dialog[data-quieto]');
      if (i % 2) await p.keyboard.press('Escape');
      else await p.locator('dialog .boton-principal').evaluate((e) => e.click());
      await p.waitForSelector('dialog', { state: 'detached' });
    });
  }
  for (let i = 0; i < veces; i++) {
    await llegar('#/practica', '.practica-panel');
    await probar('Práctica, empezar', async () => {
      await pulsar('.practica-empezar .boton');
      await p.waitForSelector('.opcion');
    });
    await probar('Práctica, comprobar', async () => {
      await pulsar(`.opcion:nth-of-type(${(i % 4) + 1})`);
      await pulsar('.barra-accion .boton');
      await p.waitForSelector('.correccion');
    });
    await probar('Práctica, ver la lección y volver', async () => {
      await pulsar('.correccion-leccion');
      await p.waitForSelector('.hoja');
      if (i % 3 !== 2) await quieto();
      await p.evaluate(() => { history.back(); });
      await p.waitForSelector('.correccion');
    });
    await probar('Práctica, siguiente', async () => {
      await pulsar('.barra-accion .boton');
      await p.waitForSelector('.opcion');
    });
    await probar('Práctica, salir', async () => {
      await pulsar('.sesion-cabecera a');
      await p.waitForSelector('.practica-acciones');
    });
    await probar('Práctica, descartar', async () => {
      await pulsar('.practica-acciones .boton-secundario');
      await p.waitForSelector('.practica-modulo');
    });
  }
  await llegar('#/progreso', '.progreso-vista');
  for (let i = 0; i < veces; i++) for (const vista of ['memoria', 'temas', 'semana']) await probar('Progreso, pestañas', () => pulsar(`#progreso-vista-${vista}`));
  await llegar('#/repasar', '.memoria-tema');
  for (let i = 0; i < veces; i++) {
    await probar('Repasar, hoja del cuestionario', async () => {
      await pulsar('.memoria-tema');
      await p.waitForSelector('dialog[open]');
      if (i % 4 === 3) await espera(i * 12);
      else await p.waitForSelector('dialog[data-quieto]');
      await p.keyboard.press('Escape');
      await p.waitForSelector('dialog', { state: 'detached' });
    });
  }
}
