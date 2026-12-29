# Errores y lo que enseñaron

Léelo antes de tocar animaciones. Cada error nuevo se añade arriba, con los mismos cinco puntos.

## Destello al cambiar de apartado (diciembre de 2026)
- **Qué se vio:** al terminar cada cambio de pantalla, la anterior reaparecía entera durante un cuadro.
- **Causa:** `::view-transition-group(*) { animation: none; }` deja `animation-fill-mode` en `none`, y las capas `old` y `new`
  lo heredan. Al acabar, `old` volvía a opacidad 1 hasta que el navegador retiraba la capa.
- **Arreglo:** `animation-fill-mode: both` en `::view-transition-old(*)` y `::view-transition-new(*)`, en `src/styles/transiciones.css`.
- **Por qué no se detectó:** la prueba miraba la mitad y el estado final, no los cuadros del cierre.
- **Qué lo evita:** `scripts/transiciones.test.ts`, dentro de `npm test`, y la prueba cuadro a cuadro de abajo.

## Franja clara en el borde derecho (diciembre de 2026)
- **Qué se vio:** en computador, una franja sin el color del fondo junto a la barra de desplazamiento.
- **Causa:** `scrollbar-gutter: stable` reservaba ese espacio fuera de la página, y el fondo no podía llegar hasta él.
- **Arreglo:** el fondo mide todo el ancho de la ventana y la página reserva la barra por su cuenta (`src/ui/barra.ts` y `src/styles/base.css`).
- **Por qué no se detectó:** Playwright oculta las barras de desplazamiento, así que en las pruebas no ocupaban espacio.
- **Qué lo evita:** revisar en computador con barras clásicas, a 700 y 1280 px. Todavía es una revisión manual.

## Prueba cuadro a cuadro
Mide la opacidad y la posición de cada pieza en todos los cuadros, hasta 5 después de terminar. Falla si algo que se había ido
vuelve, si hay un salto o si dos textos se superponen. Necesita Playwright y Chromium en el equipo; la app no los incluye.

```bash
npm run build && node scripts/cuadros/recorrer.js
```

Tarda varios minutos. Para una muestra rápida: `node scripts/cuadros/recorrer.js dist 0.15`. Si cambias la prueba, ejecútala también
sobre una versión con el error: si no falla, no sirve.
