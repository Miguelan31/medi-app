// Va dentro de index.html, antes de #app: por eso es JavaScript simple y no importa nada.
// Cada espera y cada respaldo corrige un fallo medido: ver "Entrada animada" en docs/diseno.md.
(() => {
  /** Tiempo fuera de la app a partir del cual, al volver, sale otra vez. */
  const AUSENCIA = 30 * 60 * 1000;
  const raiz = document.documentElement;
  const barra = document.querySelector('meta[name="theme-color"]');
  const pieza = ['entrada-css', 'entrada'].map((id) => document.getElementById(id).outerHTML).join('');
  let abierta = false;

  const empezar = () => {
    const e = document.getElementById('entrada');
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ventana = 'registerProperty' in CSS;
    raiz.classList.add('e-tapa');
    barra?.setAttribute('content', barra.dataset.entrada);
    let lista = abierta, dibujada = false, fase = 0;
    const destapar = () => {
      raiz.classList.remove('e-tapa');
      barra?.setAttribute('content', barra.getAttribute(`data-${raiz.dataset.tema}`));
    };
    const quitar = () => { destapar(); e.remove(); document.getElementById('entrada-css')?.remove(); };
    const abrir = () => {
      if (fase > 1) return;
      fase = 2; destapar(); setTimeout(quitar, 900);
      if (quieto) { e.animate({ opacity: [1, 0] }, { duration: 250, fill: 'forwards' }).onfinish = quitar; }
      else e.className = ventana ? 'va sale abre' : 'va sale abre simple';
    };
    const salir = () => {
      if (fase || !lista || !dibujada) return;
      if (quieto) return abrir();
      fase = 1; e.className = 'va sale'; setTimeout(abrir, 1000);
    };
    // Empieza cuando pasa el trabajo pesado del arranque: 4 cuadros seguidos a tiempo, o 900 ms como máximo.
    const inicio = performance.now(); let antes = inicio, calma = 0;
    const mirar = (t) => {
      calma = lista && t - antes < 25 ? calma + 1 : 0; antes = t;
      if (calma < 4 && t - inicio < 900) return requestAnimationFrame(mirar);
      if (!fase) { e.className = 'va'; setTimeout(() => { dibujada = true; salir(); }, quieto ? 500 : 1600); }
    };
    requestAnimationFrame(mirar);
    e.addEventListener('animationend', ({ animationName, target }) => {
      if (animationName === 'e-centro') { destapar(); requestAnimationFrame(() => requestAnimationFrame(abrir)); }
      if (target === e) quitar();
    });
    // Un toque o una tecla la salta, sin activar lo que hay debajo.
    const saltar = (ev) => { if (!e.isConnected) return removeEventListener('keydown', saltar); if (ev.type === 'keydown' && !['Enter', ' ', 'Escape'].includes(ev.key)) return; ev.preventDefault(); if (lista) abrir(); };
    e.addEventListener('click', saltar); addEventListener('keydown', saltar);
    window.appLista = () => { abierta = lista = true; salir(); };
    setTimeout(() => { if (!fase) quitar(); }, 4500); // Si la app falla, no se queda puesta.
  };
  empezar();

  let salida = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return void (salida = Date.now());
    const fuera = salida ? Date.now() - salida : 0;
    salida = 0;
    // Con una ventana abierta no sale: quedaría debajo de ella.
    if (fuera < AUSENCIA || !abierta || document.getElementById('entrada') || document.querySelector('dialog[open]')) return;
    document.getElementById('app').insertAdjacentHTML('beforebegin', pieza);
    empezar();
  });
})();
