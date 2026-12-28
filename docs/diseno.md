# Diseño: dirección "Colección"

Cada materia es un tomo encuadernado. Los valores exactos están en [`src/styles/tokens.css`](../src/styles/tokens.css);
aquí solo se explican las reglas.

## Reglas
- **Protagonista:** uno por pantalla. En Hoy, el tomo actual; los otros tres se ven por el lomo.
- **Profundidad:** sale del tomo (lomo, bisagra, canto de hojas y una sombra). Los paneles solo llevan borde.
- **Color:** neutros y tinta para la interfaz. El color de materia va en su tomo y como acento: pestaña activa, citas, índice y barra de lectura.
- **Dorado:** reservado para lo recordado y para el icono. No se usa en texto ni de adorno.
- **Estampado:** sigue el nivel que se estudia y cubre esa misma proporción del largo del dibujo. Siempre va con
  texto ("Básico: 8 %").
- **Lectura:** 17 px en celular y 18 px en computador, unos 65 caracteres por línea, sobre superficie blanca.
- **Gráficos:** cada serie tiene color (`--serie-*`), trazo y etiqueta propios. Texto del SVG de 11,5 px o más a 360 px.
- **Tipografía:** Schibsted Grotesk, pesos 400, 500, 700 y 800 (este último solo en la marca).
- **Forma:** 4 px en el lomo, 14 px en el borde libre, 12 px en controles, 16 px en paneles.
- **Movimiento:** 150 o 240 ms, solo `transform` y `opacity`. Se anula con "reducir movimiento".
- **No se usa:** emojis, confeti, degradados decorativos, vidrio, desenfoques ni sombras animadas.

## Componentes (`src/ui`)

| Componente | Uso |
| --- | --- |
| `Portada` | Tomo `normal` o `mini`. Es decorativa: acompáñala siempre del nombre en texto |
| `Dibujo` | Trazo en relieve; el dorado avanza línea a línea con el porcentaje |
| `Boton` | `principal` (uno por pantalla), `secundario` y `texto` |
| `Navegacion` | Barra inferior en celular; menú lateral desde 900 px |
| `FilaLeccion` | Orden, título y minutos; con o sin enlace |
| `AvanceNivel` | Porcentaje en texto; nunca muestra 0 % si ya se recordó algo |
| `lectura/` | Plantilla de lectura, índice, citas, fuentes, pregunta y resumen, sin lógica de datos |
| `EstadoVacio` | Qué aparecerá aquí y cuál es el siguiente paso |
| `Dialogo` | Confirmar algo que reemplaza datos |

## Tamaños
Cortes en `em`, para que respondan también al texto ampliado: 45 em (720 px) y 56,25 em (900 px) son los principales.

## Modo oscuro (pendiente)
Bastará con redefinir los colores del primer bloque de tokens; los componentes no tienen colores propios.
