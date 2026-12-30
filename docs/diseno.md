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
- **Vidrio:** solo en el menú, la barra de acción y las hojas. Las barras de la lectura son del color del fondo. Máximo dos a la vez y nunca uno
  sobre otro. Las tarjetas son translúcidas (blancas en claro, leche al 7 % en oscuro), sin desenfoque. El desenfoque no se anima.
- **Vidrio sólido:** si el navegador no lo admite, si el sistema pide menos transparencia o más contraste, o si se apaga
  "Efecto vidrio" en Ajustes. Su opacidad (88 % en claro y 90 % en oscuro) es mayor que en Figma (62 %) para cumplir AA con cualquier fondo.
- **Menú:** flota a 14 px del borde y reparte sus cinco secciones. Mientras se lee, la barra de la lectura ocupa su
  lugar; con teclado en pantalla se esconde y con el foco dentro nunca. Su alto real fija el espacio inferior.
- **Dorado:** temas completados de cada nivel sobre las previstas. Cubre esa proporción del largo del dibujo, en
  el orden de `src/ui/dibujos.ts`; al 100 % aparece el marco. Siempre va con texto ("3 de 13 temas"). En los
  lomos de Hoy, abreviado: "3/23".
- **Tema completado:** una parte queda leída al llegar a su final, y el tema se completa con todas leídas. Saltar desde el índice no cuenta las de en
  medio, ni leer como consulta desde una pregunta. Es la pantalla que sigue a la última parte: la portada de su nivel, las preguntas, que son repaso, y el
  tema siguiente. Si falta algo, dice "Te falta leer" con esas partes. Lo completado nunca deja de estarlo.
- **Tramo nuevo:** se dibuja una vez, en "Tema completado" y cuando ya se ve, en 800 ms. Sin animación si se pide reducir movimiento.
- **Ilustraciones:** las pintadas van solo dentro de los temas, sin tarjeta ni marco, a 440 px como máximo. Las portadas y los lomos
  conservan siempre el ícono sencillo de línea, que se vuelve dorado con los temas completados.
- **Papel:** el tema entero y seguido, sin menú ni barras, siempre con los colores claros y sin partir figuras (`src/styles/imprimir.css`).
- **Dibujos:** lienzo de 100 × 100 y trazo redondeado; en pequeño, menos trazos y más gruesos.
- **Lectura:** 17 px en celular y 18 px en computador, unos 65 caracteres por línea, sobre fondo sólido.
- **Lectura por partes, en todos los temas:** cada apartado es una página, sin dividir aunque sea largo. Portada con el avance y las partes; barra de arriba
  con volver, "Parte 5 de 10", Índice y tramos; barra de abajo con anterior y siguiente, en el sitio del menú. Cada parte empieza arriba y cierra con sus fuentes.
- **Todo se desplaza junto:** ningún dibujo ni columna queda fijo. Bajo la barra de arriba y sobre la de abajo, el texto se desvanece en 28 px (`--desvanecer`).
- **Lectura en computador:** el índice toma el sitio del menú lateral. Desde 1100 px, cada subtítulo lleva el texto y su dibujo lado a lado, desde la misma altura.
- **Dibujos numerados:** el dibujo va antes de lo que explica. Se numera cuando al menos tres filas coinciden con sus partes; cada fila lleva el mismo número.
- **Valores normales:** gráfica `parametros`: una pregunta por fila y una tira con lo normal en oscuro y lo de fuera en claro. Es un esquema, no una escala.
- **Rangos con ejemplos:** se desliza un valor y cada rango dice cómo lo llama.
- **Barra de partes:** se queda quieta al cambiar de parte; solo se desliza la marca dorada. Oscuro, lo leído.
- **Lo clínico, siempre en su recuadro:** "En la consulta", "Signo de alarma" o "Paso de seguridad", oscuro en los dos modos (`--consulta-*`) y nunca plegado.
- **Citas:** el número va siempre con la palabra a la que acompaña; nunca empieza un renglón.
- **Listas de fuentes:** con más de 3, plegadas y con su número. Se abren solas si un enlace lleva a ellas o al imprimir.
- **Gráficas:** una sola tarjeta: título, dibujo, frase, "En la práctica" y "Más detalles" cerrado. A 360 px, las tres
  primeras caben en 740 px de alto. Se resalta el tramo activo y se atenúa el resto. Cada serie tiene color (`--serie-*`), trazo y etiqueta propios. Texto del SVG de 11,5 px o más a 360 px.
- **Gráficas para explorar** (`etapas`, `decidir`, `proporcion`, `plazos`): lo que se mueve va en una escena, oscura en los dos modos (`--escena-*`), con lo elegido en dorado. `decidir` va
  sobre claro, porque ahí importa el color de la muestra. Verde (`--serie-2`) es normal o a tiempo y rosa (`--serie-1`) es estudiar o tarde, siempre con su palabra al lado. Al tocar, lo de abajo no se mueve.
- **Esquemas** (`alternar`, `escala`, `patrones`, `reparto`, `combinar`): la misma escena oscura. Los tramos y las áreas son cintas pintadas (`graficas/cintas/`), nunca un color liso.
- **Tablas:** tres formatos (enfrentada, lista y ficha), con la misma cinta pintada arriba. Verde y rosa solo si una columna preocupa; si no, azul y ocre. Un número suelto va en grande.
- **"Ver todo junto":** la lámina, sin nada que tocar, para consultar y para el papel. Grupos separados por una raya de color, no por cajas.
- **Reto:** el último bloque de cada tema. Primero se responde; la explicación y "En la práctica" salen después. Dice "Te faltó" o "Esta sobra", sin puntaje guardado.
- **Dibujos de las gráficas:** objetos pintados, con volumen y luz de arriba a la izquierda, iguales en los dos modos. Los nombres van siempre como texto de la app.
- **Práctica:** acierto y error llevan icono, texto y color, solo en la respuesta; nunca la pantalla entera. La corrección aparece
  en el mismo sitio. La gráfica de una pregunta va quieta, sin su título ni nada que dé la respuesta.
- **Hoy:** una sola propuesta. Primero los repasos que tocan, con su número y minutos; después, seguir o empezar un tema.
- **Volver a la app:** tras 10 minutos fuera siempre se empieza en Hoy, con "Sigue donde estabas" primero (misma parte y altura, o misma pregunta) y lo que
  tocaba hoy como segundo botón. Se deja de ofrecer al seguir o al abrir otro tema o práctica. Un resultado ya visto no se ofrece.
- **Elegir en Práctica:** el cuadrito marca el módulo entero y su nombre lo despliega para elegir temas sueltos.
  Después, qué preguntas y cuántas. Los números de cada tipo cambian con los temas. Los niveles solo salen cuando hay más de uno con preguntas. En celular, la cantidad y el botón se quedan a la vista.
- **Repasar:** un número grande, lo de hoy, con los temas mezclados y un tope diario. Lo que no cabe pasa a los días siguientes, sin avisos de atraso.
  Debajo, "Tus temas": cada uno con una frase (`FRASES`, en `src/data/dominio.ts`). Al tocarlo se arma un cuestionario a medida.
- **Al terminar una ronda:** los aciertos y "Lo que cambió", con lo de antes y lo de ahora.
- **Notas:** Otra vez, Difícil, Bien y Fácil, todas iguales y con cuándo vuelve la pregunta. En celular, dos filas. Al terminar, las falladas salen
  una vez más, solo para practicar.
- **Progreso:** tres pestañas (Semana, Memoria y Temas), una idea y una gráfica en cada una. El título dice la conclusión y cada gráfica lleva sus números
  escritos. Sin porcentajes. Colores de gráfica: `--grafica-fuerte`, `--grafica-media` y `--dorado-barra`.
- **Ajustes:** todo lo que se configura. Arriba, junto a Buscar, en celular; al pie del menú en computador.
- **Tipografía:** Schibsted Grotesk, pesos 400, 500, 700 y 800 (marca y títulos). Una excepción: el nombre del nivel en las portadas va en una cursiva
  clásica (`--fuente-nivel`, Playfair Display recortada a esas letras, 2,5 KB). No se usa en nada más; con otro nombre de nivel hay que recortarla de nuevo.
- **Temario:** arriba, el tomo del nivel y por dónde seguir en él; debajo, los niveles y sus módulos, con cuántos temas lleva cada uno. Solo destaca lo que se puede
  estudiar: lo demás queda en una fila, "Más adelante". En celular, un módulo ocupa la pantalla; desde 64 em, los módulos y sus temas se ven a la vez.
  El alto del bloque de arriba está reservado para que los niveles no se muevan al cambiar de uno a otro. Los módulos no se numeran.
- **Forma:** 3 px en el lomo, 14 px en el borde libre, 12 px en controles, 16 px en paneles, 28 px en lo que flota.
- **Toque:** lo que se pulsa se atenúa al 60 %; los botones se encogen un poco. El foco de teclado no cambia.
- **Cambio de pantalla:** 240 ms. La que sale se va en el primer tercio y la que entra empieza cuando la otra casi no se ve.
- **Movimiento:** de 150 a 280 ms, solo `transform` y `opacity`, salvo el trazo dorado y el alto de los desplegables. Las gráficas de Progreso entran en 450 ms.
  Se anula con "reducir movimiento". Un toque a mitad de una animación la corta y se atiende.
- **Cambio de pantalla:** la que sale y la que entra se mueven juntas (View Transitions o, si no hay, un fundido). El fondo,
  el menú y las barras quedan fuera; el indicador del menú se desliza.
- **No se usa:** emojis, confeti, vidrio fuera de los cuatro sitios de arriba ni sombras animadas.

## Componentes (`src/ui`)

| Componente | Uso |
| --- | --- |
| `Portada` | Tomo `normal`, con su nivel escrito, o `mini`. Es decorativa: acompáñala siempre del nombre en texto |
| `Dibujo` | Trazo en relieve; el dorado avanza trazo a trazo; `simple` para tamaños pequeños |
| `Boton` | `principal` (uno por pantalla), `secundario` y `texto` |
| `Navegacion` | Menú flotante en celular; panel lateral flotante desde 900 px |
| `FilaLeccion` | Orden, título y minutos, con o sin enlace; en Buscar |
| `AvanceNivel` | "Básico: 3 de 13 temas", siempre junto al dorado |
| `Medidor` | Nombre, barra y "3 de 13" |
| `Pestanas` | Pestañas con flechas, Inicio y Fin |
| `BarraAccion` | Botón principal de una pregunta; en celular sustituye al menú |
| `lectura/` | Plantilla de lectura, lista de partes, trozos, filas, citas, fuentes, pregunta y resumen, sin lógica de datos |
| `lectura/Ilustracion` | Figura fija de un tema: el dibujo se carga al acercarse y su espacio está reservado |
| `lectura/graficas/` | Gráficas interactivas; se descargan solo al abrir una lección que las usa. En `explorar/`, las de tocar y los retos; en `objetos/`, sus dibujos |
| `pregunta/` | Pregunta de Práctica con su corrección, y la barra de avance; las usan Práctica y Repasar |
| `EstadoVacio` | Qué aparecerá aquí y cuál es el siguiente paso |
| `Dialogo` | Hojas y ventanas. Se cierran con el botón, tocando fuera, Escape o Atrás |
| `Desplegable` | Contenido que se abre bajo su título: "Más adelante" en el Temario y listas largas. Anima solo lo que cabe en pantalla |
| `memoria/` | "Tus temas" con sus frases y la hoja del cuestionario a medida; la usan Repasar y Progreso |
| `NumeroPreguntas` | Elegir una cantidad con botones, deslizador o escribiéndola |
| `lectura/FuentesPlegables` | Fila "Fuentes · 20" con encabezado real; se usa en la lección y en la corrección de Práctica |

## Tamaños
Cortes en `em`, para que respondan también al texto ampliado: 45 em (720 px) y 56,25 em (900 px) son los principales.

## Claro, oscuro y automático
- Se elige en Ajustes, "Apariencia". Por defecto, Automático: sigue al dispositivo sin recargar.
- `<html data-tema>` vale siempre `claro` u `oscuro`. Lo pone `src/arranque.js` antes del primer dibujo, para que no haya
  destello; por eso va dentro de `index.html` y no puede importar nada.
- Manda lo guardado en IndexedDB, que también viaja en la copia. `localStorage` solo guarda una copia rápida para el arranque.
- El cambio es un fundido de 240 ms de la pantalla entera. Sin animación con "reducir movimiento".
- La barra del sistema usa `--navegacion` del modo elegido.
- Un color nuevo se define en los dos modos. La prueba mide el contraste de ambos.

## Icono
Fonendo con cara feliz sobre ciruela: los auriculares son los ojos y el resorte que une los tubos, la sonrisa. Si cambia la marca,
`node scripts/iconos.js` los vuelve a dibujar. La pantalla de arranque es ciruela con ese icono. Los libros conservan su dibujo de línea.

## Entrada animada
El fonendo del icono se dibuja, sonríe, late y parpadea; el trazo se recoge en la campana, que va al centro y se abre como una ventana
hacia la app. Dura unos 3 s y se salta con un toque. Está en `src/entrada/` y va en línea en `index.html`, antes de `#app`.
- Sale al abrir, al recargar y al volver tras 30 minutos o más fuera. Nunca al cambiar de pantalla ni con una ventana abierta.
- Es la única animación larga y la única que mueve algo distinto de `transform` y `opacity`, porque nadie espera nada mientras tanto:
  la app carga por detrás y avisa con `appLista()`.
- Cada decisión corrige un fallo medido. No empieza hasta 4 cuadros seguidos a tiempo (se trababa 0,3 s en celulares lentos). La app
  no se pinta debajo mientras no se ve (en iPad iba a la mitad de velocidad). Con "reducir movimiento" cierra con `animate()`, porque
  `movimiento.css` apaga las animaciones de CSS. A los 4,5 s se quita sola aunque la app falle.
- La barra del sistema es ciruela mientras dura.
- Las pruebas cuadro a cuadro de otras animaciones se sirven sin ella (`scripts/cuadros/servidor.js`).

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
| consulta-texto / consulta | 4,5 | 14,20 | 16,42 |
| consulta-titulo / consulta | 4,5 | 9,69 | 11,21 |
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
