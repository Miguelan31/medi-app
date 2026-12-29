# Diseño: dirección "Colección"

Dos colores de marca: **Ciruela** `#381932` y **Leche** `#FFF3E6`. Cada modo es el inverso del otro.
Cada nivel es un tomo encuadernado, en su tono de ciruela (claro) o de leche (oscuro). Los valores exactos están en [`src/styles/tokens.css`](../src/styles/tokens.css);
aquí solo se explican las reglas.

## Reglas
- **Protagonista:** uno por pantalla. En Hoy, el tomo actual; los otros dos se ven por el lomo.
- **Profundidad:** sale del tomo (lomo, bisagra, canto de hojas y una sombra).
- **Color:** neutros y tinta para la interfaz. La marca va en los tomos, en el tinte del fondo y como acento.
  `--materia` y `--lomo` son solo para los tomos (`data-nivel`); textos y elementos activos usan `--marca`, y lo que va
  encima de ella, `--sobre-accion`. Ningún color se escribe fuera de tokens: lo impide `scripts/colores.test.ts`.
- **Fondo:** degradado fijo, sin desenfoque, con el tinte de la sección (`useTinte`). Lectura y preguntas usan color sólido.
  Llega siempre al borde; el contenido reserva el ancho de la barra de desplazamiento (`--barra`) y por eso no salta.
- **Vidrio:** solo en el menú, la barra de lectura, la barra de acción y las hojas. Máximo dos a la vez y nunca uno
  sobre otro. Las tarjetas son translúcidas (blancas en claro, leche al 7 % en oscuro), sin desenfoque. El desenfoque no se anima.
- **Vidrio sólido:** si el navegador no lo admite, si el sistema pide menos transparencia o más contraste, o si se apaga
  "Efecto vidrio" en Progreso. Su opacidad (88 % en claro y 90 % en oscuro) es mayor que en Figma (62 %) para cumplir AA con cualquier fondo.
- **Menú:** flota a 14 px del borde y reparte sus cinco secciones. En la lectura se esconde al bajar y vuelve al subir o al
  final; con teclado en pantalla se esconde y con el foco dentro nunca. Su alto real fija el espacio inferior.
- **Dorado:** temas completados de cada nivel sobre las previstas. Cubre esa proporción del largo del dibujo, en
  el orden de `src/ui/dibujos.ts`; al 100 % aparece el marco. Siempre va con texto ("3 de 13 lecciones"). En los
  lomos de Hoy, abreviado: "3/23".
- **Tema completado:** un tema queda completado cuando la barra llega al 100 % y todos sus apartados pasaron por la pantalla (sin contar
  fuentes ni preguntas). Un apartado se da por visto al llegar a su final desplazándose; saltar desde el índice no cuenta los de en medio. Si se
  llega al final con apartados sin ver, la barra se queda en 99 % y ese sitio dice "Te falta leer:" con un enlace a cada uno; al verlos se completa.
  No cuenta como consulta desde Práctica, y nunca deja de estarlo.
  Las preguntas son repaso. Al completarse, entre el texto y las fuentes aparece "Tema completado" con la portada de su nivel, en un
  sitio reservado que no mueve la lectura. Al volver queda solo la línea y la barra dice "Completado".
- **Tramo nuevo:** se dibuja una vez, en "Tema completado" y cuando ya se ve, en 800 ms. Sin animación si se pide reducir movimiento.
- **Ilustraciones:** las pintadas van solo dentro de los temas, sin tarjeta ni marco, a 440 px como máximo. Las portadas y los lomos
  conservan siempre el ícono sencillo de línea, que se vuelve dorado con los temas completados.
- **Papel:** sin menú ni barras, siempre con los colores claros y sin partir figuras (`src/styles/imprimir.css`).
- **Dibujos:** lienzo de 100 × 100 y trazo redondeado; en pequeño, menos trazos y más gruesos.
- **Lectura:** 17 px en celular y 18 px en computador, unos 65 caracteres por línea, sobre fondo sólido.
- **Final de la lección:** "Fuentes · 20" plegada, "Comprueba lo que recuerdas" con el botón principal y una fila discreta con la
  siguiente lección (o volver al temario). Pasar a la siguiente no completa nada. El porcentaje llega al 100 % donde acaba el texto.
- **Listas de fuentes:** con más de 3, plegadas y con su número. Se abren solas si un enlace lleva a ellas o al imprimir.
- **Gráficas:** una sola tarjeta: título, dibujo, frase, "En la práctica" y "Más detalles" cerrado. A 360 px, las tres
  primeras caben en 740 px de alto. Se resalta el tramo activo y se atenúa el resto. Cada serie tiene color (`--serie-*`), trazo y etiqueta propios. Texto del SVG de 11,5 px o más a 360 px.
- **Práctica:** acierto y error llevan icono, texto y color, solo en la respuesta; nunca la pantalla entera. La corrección aparece
  en el mismo sitio. La gráfica de una pregunta va quieta, sin su título ni nada que dé la respuesta.
- **Hoy:** una sola propuesta. Primero los repasos que tocan, con su número y minutos; después, seguir o empezar un tema.
- **Repasar:** solo lo de hoy, con los temas mezclados y un tope diario (10, 20, 30 o 50). Lo que no cabe pasa a los días siguientes, sin avisos de atraso.
- **Notas:** Otra vez, Difícil, Bien y Fácil, todas iguales y con cuándo vuelve la pregunta. En celular, dos filas. Al terminar, las falladas salen
  una vez más, solo para practicar.
- **Progreso:** cada medida lleva una línea que dice qué cuenta. Sin porcentajes.
- **Tipografía:** Schibsted Grotesk, pesos 400, 500, 700 y 800 (marca y títulos).
- **Forma:** 3 px en el lomo, 14 px en el borde libre, 12 px en controles, 16 px en paneles, 28 px en lo que flota.
- **Toque:** lo que se pulsa se atenúa al 60 %; los botones se encogen un poco. El foco de teclado no cambia.
- **Cambio de pantalla:** 240 ms. La que sale se va en el primer tercio y la que entra empieza cuando la otra casi no se ve.
- **Movimiento:** de 150 a 280 ms, solo `transform` y `opacity`, salvo el trazo dorado y el alto de los desplegables.
  Se anula con "reducir movimiento". Un toque a mitad de una animación la corta y se atiende.
- **Cambio de pantalla:** la que sale y la que entra se mueven juntas (View Transitions o, si no hay, un fundido). El fondo,
  el menú y las barras quedan fuera; el indicador del menú se desliza.
- **No se usa:** emojis, confeti, vidrio fuera de los cuatro sitios de arriba ni sombras animadas.

## Componentes (`src/ui`)

| Componente | Uso |
| --- | --- |
| `Portada` | Tomo `normal` o `mini`. Es decorativa: acompáñala siempre del nombre en texto |
| `Dibujo` | Trazo en relieve; el dorado avanza trazo a trazo; `simple` para tamaños pequeños |
| `Boton` | `principal` (uno por pantalla), `secundario` y `texto` |
| `Navegacion` | Menú flotante en celular; panel lateral flotante desde 900 px |
| `FilaLeccion` | Orden, título, minutos y estado; con o sin enlace |
| `AvanceNivel` | "Básico: 3 de 13 lecciones", siempre junto al dorado |
| `Medidor` | Nombre, barra y "3 de 13" |
| `Pestanas` | Pestañas con flechas, Inicio y Fin |
| `BarraAccion` | Botón principal de una pregunta; en celular sustituye al menú |
| `lectura/` | Plantilla de lectura, índice, citas, fuentes, pregunta y resumen, sin lógica de datos |
| `lectura/Ilustracion` | Figura fija de un tema: el dibujo se carga al acercarse y su espacio está reservado |
| `lectura/graficas/` | Gráficas interactivas; se descargan solo al abrir una lección que las usa |
| `pregunta/` | Pregunta de Práctica con su corrección, y la barra de avance; las usan Práctica y Repasar |
| `EstadoVacio` | Qué aparecerá aquí y cuál es el siguiente paso |
| `Dialogo` | Hojas y ventanas. Se cierran con el botón, tocando fuera, Escape o Atrás |
| `Desplegable` | Contenido que se abre bajo su título: módulos del Temario, índice y listas largas. Anima solo lo que cabe en pantalla |
| `lectura/FuentesPlegables` | Fila "Fuentes · 20" con encabezado real; se usa en la lección y en la corrección de Práctica |

## Tamaños
Cortes en `em`, para que respondan también al texto ampliado: 45 em (720 px) y 56,25 em (900 px) son los principales.

## Claro, oscuro y automático
- Se elige en Progreso, "Apariencia". Por defecto, Automático: sigue al dispositivo sin recargar.
- `<html data-tema>` vale siempre `claro` u `oscuro`. Lo pone `src/arranque.js` antes del primer dibujo, para que no haya
  destello; por eso va dentro de `index.html` y no puede importar nada.
- Manda lo guardado en IndexedDB, que también viaja en la copia. `localStorage` solo guarda una copia rápida para el arranque.
- El cambio es un fundido de 240 ms de la pantalla entera. Sin animación con "reducir movimiento".
- La barra del sistema usa `--navegacion` del modo elegido.
- Un color nuevo se define en los dos modos. La prueba mide el contraste de ambos.

## Icono
Libro con anillo. Suelto: tapa ciruela y anillo leche. Adaptable y de iPhone: fondo ciruela y libro leche. Si cambia la marca,
`node scripts/iconos.js` los vuelve a dibujar. La pantalla de arranque es ciruela con ese icono.

## Contraste medido (AA)
Peor caso de cada pareja. "Fondo de página" incluye el degradado de cada sección y las tarjetas translúcidas encima. El vidrio
se mide sin desenfoque y con texto, tomos y colores de gráfica detrás. Las opacidades de relieve son decorativas.

| Pareja (peor caso) | Mínimo | Claro | Oscuro |
| --- | --- | --- | --- |
| texto / cualquier fondo de página | 4,5 | 11,07 | 8,44 |
| texto-2 / cualquier fondo de página | 4,5 | 5,45 | 5,50 |
| marca / cualquier fondo de página | 4,5 | 11,07 | 8,44 |
| error / cualquier fondo de página | 4,5 | 5,32 | 5,42 |
| exito / cualquier fondo de página | 4,5 | 5,80 | 5,64 |
| dorado-texto / cualquier fondo de página | 4,5 | 5,75 | 5,76 |
| texto / suave y banda | 4,5 | 12,73 | 9,71 |
| texto-2 / suave y banda | 4,5 | 6,27 | 6,33 |
| sobre-accion / accion | 4,5 | 14,19 | 14,19 |
| sobre-accion / accion-activa | 4,5 | 10,81 | 11,57 |
| sobre-accion / marca | 4,5 | 14,19 | 14,19 |
| texto / navegacion | 4,5 | 14,73 | 14,19 |
| texto / error-fondo | 4,5 | 12,83 | 9,88 |
| error / error-fondo | 4,5 | 6,17 | 6,35 |
| superficie / error (icono) | 3 | 7,29 | 7,69 |
| texto / exito-fondo | 4,5 | 13,16 | 8,86 |
| exito / exito-fondo | 4,5 | 6,89 | 5,92 |
| superficie / exito (icono) | 3 | 7,94 | 8,00 |
| borde-control / cualquier fondo de página | 3 | 3,02 | 3,15 |
| dorado-barra / cualquier fondo de página | 3 | 3,25 | 5,76 |
| dorado-barra / barra vacía | 3 | 3,03 | 5,53 |
| marca / barra vacía | 3 | 10,32 | 8,10 |
| serie-1 / superficie y fondo | 4,5 | 6,45 | 6,82 |
| serie-1 / su tejido | 3 | 5,31 | 4,86 |
| texto / tejido de serie-1 | 4,5 | 11,69 | 8,54 |
| serie-2 / superficie y fondo | 4,5 | 6,72 | 7,36 |
| serie-2 / su tejido | 3 | 5,61 | 5,33 |
| texto / tejido de serie-2 | 4,5 | 11,84 | 8,67 |
| serie-3 / superficie y fondo | 4,5 | 7,79 | 7,57 |
| serie-3 / su tejido | 3 | 6,43 | 5,33 |
| texto / tejido de serie-3 | 4,5 | 11,72 | 8,43 |
| serie-4 / superficie y fondo | 4,5 | 5,77 | 7,59 |
| serie-4 / su tejido | 3 | 4,89 | 5,32 |
| texto / tejido de serie-4 | 4,5 | 12,03 | 8,40 |
| dibujo-freno / fondo de lectura | 3 | 3,71 | 3,83 |
| texto / vidrio, con contenido detrás | 4,5 | 11,98 | 8,97 |
| texto-2 / vidrio, con contenido detrás | 4,5 | 5,90 | 5,85 |
| vidrio-texto / vidrio, con contenido detrás | 4,5 | 7,07 | 6,79 |
| seccion / vidrio y su marca activa | 4,5 | 9,94 | 6,12 |
| sobre-tomo / tomo basico | 4,5 | 14,19 | 14,19 |
| dorado / tomo basico | 3 | 9,68 | 5,62 |
| sobre-tomo / tomo intermedio | 4,5 | 10,06 | 11,32 |
| dorado / tomo intermedio | 3 | 6,86 | 4,48 |
| sobre-tomo / tomo avanzado | 4,5 | 6,35 | 8,83 |
| dorado / tomo avanzado | 3 | 4,33 | 3,50 |
