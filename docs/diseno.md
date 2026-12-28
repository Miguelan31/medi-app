# Diseño: dirección "Colección"

Cada materia es un tomo encuadernado. Los valores exactos están en [`src/styles/tokens.css`](../src/styles/tokens.css);
aquí solo se explican las reglas.

## Reglas
- **Protagonista:** uno por pantalla. En Hoy, el tomo actual; los otros tres se ven por el lomo.
- **Profundidad:** sale del tomo (lomo, bisagra, canto de hojas y una sombra).
- **Color:** neutros y tinta para la interfaz. El color de materia va en su tomo, en el tinte del fondo y como acento.
- **Fondo:** degradado fijo, sin desenfoque, con el tinte de la materia (`useTinte`). Lectura y preguntas usan color sólido.
- **Vidrio:** solo en el menú, la barra de lectura, la barra de acción y las hojas. Máximo dos a la vez y nunca uno
  sobre otro. Las tarjetas son blancas translúcidas, sin desenfoque. El desenfoque no se anima.
- **Vidrio sólido:** si el navegador no lo admite, si el sistema pide menos transparencia o más contraste, o si se apaga
  "Efecto vidrio" en Progreso. Su opacidad (86 %) es mayor que en Figma (62 %) para cumplir AA con cualquier fondo.
- **Menú:** flota a 14 px del borde y reparte de 4 a 5 secciones. En la lectura se esconde al bajar y vuelve al subir o al
  final; con teclado en pantalla se esconde y con el foco dentro nunca. Su alto real fija el espacio inferior.
- **Dorado:** lecciones completadas del nivel abierto sobre las previstas. Cubre esa proporción del largo del dibujo, en
  el orden de `src/ui/dibujos.ts`; al 100 % aparece el marco. Siempre va con texto ("3 de 13 lecciones"). Los lomos de Hoy
  solo llevan relieve porque no hay sitio para ese texto.
- **Tramo nuevo:** se dibuja una vez, al completar la lección, en 800 ms. Sin animación si se pide reducir movimiento.
- **Dibujos:** lienzo de 100 × 100 y trazo redondeado; en pequeño, menos trazos y más gruesos.
- **Lectura:** 17 px en celular y 18 px en computador, unos 65 caracteres por línea, sobre fondo sólido.
- **Gráficas:** cada serie tiene color (`--serie-*`), trazo y etiqueta propios. Texto del SVG de 11,5 px o más a 360 px.
- **Tipografía:** Schibsted Grotesk, pesos 400, 500, 700 y 800 (marca y títulos).
- **Forma:** 3 px en el lomo, 14 px en el borde libre, 12 px en controles, 16 px en paneles, 28 px en lo que flota.
- **Movimiento:** 150 o 240 ms, solo `transform` y `opacity`, salvo el trazo dorado. Se anula con "reducir movimiento".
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
| `lectura/graficas/` | Gráficas interactivas; se descargan solo al abrir una lección que las usa |
| `EstadoVacio` | Qué aparecerá aquí y cuál es el siguiente paso |
| `Dialogo` | Confirmar algo que reemplaza datos |

## Tamaños
Cortes en `em`, para que respondan también al texto ampliado: 45 em (720 px) y 56,25 em (900 px) son los principales.

## Modo oscuro (pendiente)
Bastará con redefinir los colores del primer bloque de tokens; los componentes no tienen colores propios.
