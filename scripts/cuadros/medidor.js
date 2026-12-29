/**
 * Se ejecuta dentro de la página. Anota en cada cuadro la opacidad y la posición de lo que se anima, desde que empieza
 * hasta 5 cuadros después de terminar. Aquí solo se mide; `juzgar.js` decide si está bien.
 */
export function medidor() {
  const DESPUES = 5;
  const CAPAS = { root: null, pagina: '.pagina', menu: null, marca: '.cabecera-fila', arriba: '.lectura-barra', abajo: '.barra-accion, .lectura-pie', aviso: '.zona-aviso' };
  const registros = (window.__registros = []);
  let pendientes = 0;
  window.__quieto = () => pendientes === 0;
  const cuadro = () => new Promise(requestAnimationFrame);
  const ahora = () => document.timeline.currentTime;

  /** Desplazamiento de `transform` más `translate`, en píxeles. */
  const lugar = (e, alto) => {
    const m = e.transform === 'none' ? new DOMMatrix() : new DOMMatrix(e.transform);
    const [tx, ty] = e.translate === 'none' ? ['0', '0'] : [...e.translate.split(' '), '0'];
    const px = (v, total) => (v.endsWith('%') ? (parseFloat(v) * total) / 100 : parseFloat(v));
    return { x: m.e + px(tx, 0), y: m.f + px(ty, alto) };
  };

  const capa = (nombre) => {
    const de = (parte) => getComputedStyle(document.documentElement, `::view-transition-${parte}(${nombre})`);
    const grupo = de('group');
    // Una pieza que no existe no tiene medidas en píxeles.
    if (!grupo.width.endsWith('px')) return undefined;
    const base = lugar(grupo, parseFloat(grupo.height));
    const leer = (parte) => {
      const e = de(parte);
      if (!e.width.endsWith('px') || e.display === 'none') return undefined;
      const l = lugar(e, parseFloat(e.height));
      return { v: Number(grupo.opacity) * Number(e.opacity), x: base.x + l.x, y: base.y + l.y };
    };
    return { old: leer('old'), new: leer('new') };
  };

  const foto = () => {
    const capas = {};
    for (const nombre of Object.keys(CAPAS)) {
      const c = capa(nombre);
      if (c) capas[nombre] = c;
    }
    return { t: ahora(), capas };
  };

  /** Lo que queda en la página cuando el navegador retira las capas. */
  const reales = () => {
    const r = {};
    for (const [nombre, selector] of Object.entries(CAPAS)) {
      const e = selector && document.querySelector(selector);
      if (!e) continue;
      const caja = e.getBoundingClientRect();
      r[nombre] = { v: Number(getComputedStyle(e).opacity), x: caja.x, y: caja.y };
    }
    return r;
  };

  let ultima;
  const iniciar = document.startViewTransition.bind(document);
  document.startViewTransition = (cambiar) => {
    if (ultima) ultima.cortada = true;
    const reg = { tipo: 'pantalla', cortada: false, cuadros: [], despues: [] };
    ultima = reg;
    registros.push(reg);
    pendientes++;
    const t = iniciar(cambiar);
    const saltar = t.skipTransition.bind(t);
    t.skipTransition = () => { if (!reg.fin) reg.cortada = true; saltar(); };
    t.finished.finally(() => { reg.fin = true; }).catch(() => undefined);
    void (async () => {
      await t.ready.catch(() => undefined);
      reg.sentido = document.documentElement.dataset.sentido;
      while (reg.despues.length < DESPUES && ultima === reg) {
        await cuadro();
        if (ultima !== reg) break;
        const f = foto();
        if (Object.keys(f.capas).length) reg.cuadros.push(f);
        else if (reg.fin) reg.despues.push(reales());
      }
      pendientes--;
    })();
    return t;
  };

  /** Hojas: ventana, velo y el fondo sólido que tapa el vidrio de detrás. */
  const hoja = (d) => {
    const e = getComputedStyle(d);
    const vidrio = document.querySelector('.vidrio:not(dialog)');
    return {
      t: ahora(), abierto: 'abierto' in d.dataset, quieto: 'quieto' in d.dataset, v: Number(e.opacity), y: lugar(e, d.offsetHeight).y,
      velo: Number(getComputedStyle(d, '::backdrop').opacity),
      solido: vidrio && innerWidth < 900 ? Number(getComputedStyle(vidrio, '::before').opacity) : undefined,
      alto: innerHeight, arriba: d.getBoundingClientRect().top,
    };
  };
  const abrir = HTMLDialogElement.prototype.showModal;
  HTMLDialogElement.prototype.showModal = function () {
    abrir.call(this);
    const reg = { tipo: 'hoja', cuadros: [], alQuitar: undefined, despues: [] };
    registros.push(reg);
    this.registro = reg;
    pendientes++;
    void (async () => {
      while (!reg.alQuitar) {
        await cuadro();
        if (!reg.alQuitar) reg.cuadros.push(hoja(this));
        // Abierta y quieta: no hace falta seguir hasta que empiece a cerrarse.
        while (!reg.alQuitar && 'quieto' in this.dataset && reg.cuadros.at(-1).quieto) await cuadro();
      }
      for (let i = 0; i < DESPUES; i++) {
        await cuadro();
        reg.despues.push(document.querySelectorAll('dialog[open]').length);
      }
      pendientes--;
    })();
  };
  const cerrar = HTMLDialogElement.prototype.close;
  HTMLDialogElement.prototype.close = function () {
    // El instante exacto antes de quitarla.
    this.registro.alQuitar = hoja(this);
    cerrar.call(this);
  };

  /** Desplegables: su alto en cada cuadro y justo antes de volver al natural. Solo la parte que cabe en pantalla: es la que se anima. */
  const altoVisible = (e) => {
    const { top, height } = e.getBoundingClientRect();
    return Math.min(height, Math.max(0, innerHeight - top));
  };
  const quitar = Element.prototype.removeAttribute;
  Element.prototype.removeAttribute = function (nombre) {
    if (nombre === 'data-moviendo' && this.registro) {
      this.registro.fin = altoVisible(this);
      this.registro.final = this.registro.antes;
    }
    quitar.call(this, nombre);
  };
  const alternar = Element.prototype.toggleAttribute;
  Element.prototype.toggleAttribute = function (nombre, si) {
    const r = alternar.call(this, nombre, si);
    if (nombre !== 'data-moviendo' || !si) return r;
    if (this.registro && this.registro.fin === undefined) this.registro.cortada = true;
    const caja = this.querySelector('.desplegable-caja');
    const reg = (this.registro = { tipo: 'desplegable', cierra: this.hasAttribute('data-cerrando'), cuadros: [], despues: [] });
    registros.push(reg);
    pendientes++;
    void (async () => {
      while (reg.despues.length < DESPUES && !reg.cortada) {
        await cuadro();
        const h = altoVisible(this);
        if (reg.fin === undefined) reg.cuadros.push({ t: ahora(), h, meta: parseFloat(caja.style.height) });
        else reg.despues.push(h);
      }
      pendientes--;
    })();
    return r;
  };

  /** Sigue una pieza suelta durante un tiempo: el indicador del menú, el punto de una gráfica. */
  window.__seguir = (selector, ms) => {
    const reg = { tipo: 'pieza', selector, cuadros: [] };
    registros.push(reg);
    pendientes++;
    void (async () => {
      const hasta = ahora() + ms;
      while (ahora() < hasta) {
        await cuadro();
        const e = document.querySelector(selector);
        if (e) reg.cuadros.push({ t: ahora(), v: Number(getComputedStyle(e).opacity), x: e.getBoundingClientRect().x });
      }
      pendientes--;
    })();
  };
}
