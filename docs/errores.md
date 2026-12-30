# Errores y lo que enseñaron

Léelo antes de tocar animaciones. Cada error nuevo se añade arriba, con los mismos cinco puntos.

## La pantalla anterior salía gigante o diminuta al abrir un tema (30 dic 2026)
- **Qué se vio:** en computador, al abrir un tema el Temario se veía ampliado un instante; al cerrarlo, el tema se veía diminuto y una franja tapaba el título.
- **Causa:** el navegador da a la captura que sale el ancho de la que entra. La página del Temario y la de un tema no miden lo mismo, y tampoco el menú y el índice.
- **Arreglo:** cada captura conserva su ancho y se queda donde estaba (`--desfase-x`). El menú y el índice tienen nombres distintos, y en computador las barras del tema se funden con su página.
- **Por qué no se detectó:** la prueba cuadro a cuadro medía opacidad y posición, no el tamaño.
- **Qué lo evita:** `scripts/navegador/tamano.js` compara el ancho de cada captura con el de su página al abrir y cerrar un tema.

## La barra de partes parpadeaba al avanzar (29 dic 2026)
- **Qué se vio:** al pasar de parte, la barra de arriba se estiraba desde la izquierda y dejaba un hueco debajo.
- **Causa:** la gráfica de Memoria, en Progreso, usaba la misma clase, `tramos`. Todo el CSS viaja junto, y la barra heredó su animación y sus márgenes.
- **Arreglo:** cada una tiene su nombre. Además, la barra ya no se funde entre partes: solo se mueve su marca.
- **Por qué no se detectó:** las pruebas cuadro a cuadro miraban la página, no lo que ocurría dentro de la barra.
- **Qué lo evita:** `scripts/estilos.test.ts` falla si dos archivos definen la misma clase o animación.

## Un círculo de más en los tipos sin preguntas de Práctica (29 dic 2026)
- **Qué se vio:** en los tipos que no se podían elegir aparecía el control del navegador encima de la fila.
- **Causa:** la opacidad de lo desactivado (0,55) se aplicaba también al control, que debe quedar invisible.
- **Arreglo:** esa opacidad ya no alcanza al `input` (`src/features/practica/practica.css`).
- **Qué lo evita:** `scripts/navegador/cuestionario.js` mira que el control siga invisible.

## Partes leídas de más al abrir un tema antiguo (29 dic 2026)
- **Qué se vio:** al abrir un tema completado hace tiempo, Progreso sumaba todas sus partes a "Partes leídas esta semana".
- **Causa:** las lecturas antiguas no guardaban qué partes se leyeron. Al abrirlas se completan, y ese cambio se contaba como lectura de hoy.
- **Arreglo:** si la lectura anterior no lo guardaba, ese primer cambio no se cuenta (`guardarLectura`, en `src/data/progreso.ts`).
- **Por qué no se detectó:** las pruebas de la actividad usaban datos nuevos. Se vio al revisar el código, antes de publicarlo.
- **Qué lo evita:** `scripts/navegador/repaso.js` abre un tema completado con datos de la versión 3 y mira que no sume partes.

## Tablas montadas sobre el texto al imprimir (29 dic 2026)
- **Qué se vio:** en el PDF de una lección, la última fila de algunas tablas y algún párrafo quedaban encima de lo siguiente.
- **Causa:** dos cosas que Chrome no cuenta al pasar de página: el encabezado que repite en una tabla partida (`thead`) y lo que crece
  dentro de una cuadrícula (`display: grid`).
- **Arreglo:** en papel, el encabezado no se repite y la lección usa bloques seguidos (`src/styles/imprimir.css`), que se importa al
  final de `src/main.tsx`: si no, los estilos de la lectura lo pisan.
- **Por qué no se detectó:** antes de este cambio, la impresión no se revisaba página por página.
- **Qué lo evita:** guardar una lección con tablas como PDF y mirar todas sus páginas. Todavía es una revisión manual.

## Lista larga que se abría casi de golpe (29 dic 2026)
- **Qué se vio:** al plegar las fuentes de una lección, abrirlas movía hasta 950 px en un solo cuadro.
- **Causa:** `Desplegable` animaba el alto entero (unos 3000 px) en 240 ms, aunque en pantalla caben unos 400.
- **Arreglo:** solo se anima lo que cabe en la pantalla; el resto aparece por debajo del borde, donde no se ve.
- **Por qué no se detectó:** los desplegables anteriores eran cortos.
- **Qué lo evita:** `scripts/cuadros/recorrer.js` abre y cierra las fuentes de una lección y mide el alto visible.

## Dibujo bajo en las portadas sin rótulo (diciembre de 2026)
- **Qué se vio:** en Temario y Progreso, el dibujo quedaba más cerca del borde inferior (a 360 px, 71 px arriba y 54 abajo).
- **Causa:** los trazos no están en el centro de su lienzo de 100 × 100. Al centrar el lienzo, el dibujo quedaba bajo.
- **Arreglo:** el encuadre del SVG (`ENCUADRE`, en `src/ui/dibujos.ts`) se ajusta a los trazos. Hoy compensa su posición y no cambia.
- **Por qué no se detectó:** se comprobaba la posición del SVG, no la de lo dibujado.
- **Qué lo evita:** `src/ui/dibujos.test.ts`, dentro de `npm test`. En el navegador, `npm run build && node scripts/centrado.js`
  mide los trazos en Hoy, Temario y Progreso.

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
VER_BORRADORES=1 npm run build && node scripts/cuadros/recorrer.js
```

Para el arranque y el cambio entre claro y oscuro (medio minuto): `npm run build && node scripts/cuadros/tema.js`.

La completa tarda varios minutos. Para una muestra rápida: `node scripts/cuadros/recorrer.js dist 0.15`. Si cambias la prueba, ejecútala también
sobre una versión con el error: si no falla, no sirve.

## Falsos avisos de la prueba (29 dic 2026)
Al añadir Práctica, la prueba falló sin que fallara la app. Comprueba esto antes de tocar una animación:
- **Toque fuera de la pantalla:** una página creció y el botón quedó desplazado. Vuelve arriba antes de tocar el menú superior.
- **Hoja cerrada a mitad de su entrada:** un paso normal parecía un salto porque se comparaba con el trozo visto. Se compara con
  el viaje completo.

- **Cuadros desordenados:** los cuadros grabados pueden llegar en otro orden. `tema.js` los ordena por su hora.
- **Desplazar cambia la luz:** en `tema.js`, primero se coloca el selector a la vista y luego se graba.

## Palabra larga fuera de la tarjeta (29 dic 2026)
A 360 px con texto al 200 %, "gonadotropinas" se salía de la tarjeta de preguntas. `break-word` no reduce el ancho mínimo dentro
de una rejilla: hacen falta `minmax(0, 1fr)` y `anywhere`. Mide el borde de la tarjeta, no solo el de la pantalla.
Pasó lo mismo en la lista de fuentes (`.fuentes`), con títulos largos en inglés.
Y el 30 dic 2026 en el título de la portada del tema, con "anticonceptivos": ahora se parte con guion, y solo si la palabra es muy larga.

## La barra de acción cambia de alto (29 dic 2026)
Al pasar de un botón a cuatro notas, el hueco del aviso de versión nueva saltaba a mitad de la transición. `ResizeObserver` avisa después de la
captura: `useAlto` mide también en cada dibujo. En la transición, lo que sale y lo que entra se apoyan abajo.
