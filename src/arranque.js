// Va dentro de index.html y se ejecuta antes del primer dibujo: por eso es JavaScript simple y no importa nada.
// Lee la copia rápida del ajuste "Apariencia"; src/ui/tema.ts la compara después con IndexedDB.
(() => {
  let elegido = null;
  try {
    elegido = localStorage.getItem('medi-app-apariencia');
  } catch {
    // Sin acceso al almacenamiento se sigue al sistema.
  }
  const oscuro = elegido === 'oscuro' || (elegido !== 'claro' && matchMedia('(prefers-color-scheme: dark)').matches);
  const tema = oscuro ? 'oscuro' : 'claro';
  document.documentElement.dataset.tema = tema;
  const barra = document.querySelector('meta[name="theme-color"]');
  if (barra) barra.setAttribute('content', barra.getAttribute(`data-${tema}`));
})();
