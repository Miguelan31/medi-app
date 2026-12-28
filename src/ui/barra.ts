/**
 * Publica en `--barra` lo que ocupa la barra de desplazamiento: 0 si flota, como en celulares.
 * La página reserva siempre ese ancho (src/styles/base.css): no salta cuando la barra aparece o desaparece,
 * y el fondo puede llegar hasta el borde.
 */
export function vigilarBarra(): void {
  const medir = (): void => {
    const prueba = document.createElement('div');
    prueba.style.cssText = 'position:absolute;visibility:hidden;width:100px;overflow:scroll';
    document.body.append(prueba);
    document.documentElement.style.setProperty('--barra', `${prueba.offsetWidth - prueba.clientWidth}px`);
    prueba.remove();
  };
  medir();
  // Con el zoom del navegador cambia su ancho en píxeles de la página.
  addEventListener('resize', medir);
}
