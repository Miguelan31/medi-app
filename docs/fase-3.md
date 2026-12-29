# Fase 3: gráficas interactivas y sección Práctica
**Estado:** pull request A fusionado, y después un pulido (solo Ginecología, transiciones y gráficas más claras). El B (Práctica) está construido y espera revisión; su banco de preguntas sigue en `borrador`.

## A. Diseño
[Diseño elegido en Figma](https://www.figma.com/design/yedezrSt6jmeYnp9Gao5bZ?node-id=5-2), página "Diseño final". Abre solo el
marco de la pantalla en la que trabajes, traduce sus valores a los tokens y no copies su código. Sus números son de ejemplo.
Si algo rompe contraste, tamaño táctil o rendimiento, dilo antes de cambiarlo.

**Menú flotante**
- Separado 14 px de los bordes y de la zona segura. Hasta cinco secciones, con icono y texto. "Práctica" se añade en el pull
  request B; el menú debe pasar de 4 a 5 sin rehacerse. En computador es un panel lateral flotante.
- Nada queda tapado al llegar al final de una página.
- En la lectura se oculta al bajar y reaparece al subir o al llegar al final. En las preguntas lo sustituye una barra con el
  botón principal. Se oculta con el teclado abierto y nunca si el foco está dentro.

**Vidrio**
- Desenfoque real solo en menú, barra de lectura, barra de acción y hojas: máximo dos a la vez y nunca uno sobre otro.
- Tarjetas: blanco translúcido sobre un degradado fijo, sin desenfoque. Lectura, gráficas y preguntas: fondo sólido.
- Versión sólida sin soporte, con "reducir transparencia", con "más contraste" o al apagar "Efecto vidrio" en Progreso.
- Contraste AA con cualquier contenido detrás. No se anima el desenfoque.

**Dibujos y dorado**
- Dibujo nuevo en `src/ui/dibujos.ts`; en pequeño, menos trazos y más gruesos. Al 100 %, marco dorado.
- *(Regla cambiada el 29 dic 2026: un tema se completa al leerlo hasta el 100 %; ver [diseno.md](diseno.md).)*
- El dorado mide lecciones completadas del nivel abierto sobre las previstas. Una lección se completa al abrirla y responder
  todas sus preguntas de memoria, aunque falle alguna, y no se pierde al fallar después.
- Siempre con texto: "3 de 13 lecciones". El tramo nuevo se dibuja una vez, en menos de un segundo.
- Progreso separa lecciones completadas, preguntas recordadas y, desde el pull request B, aciertos en Práctica.
- La racha de Figma queda fuera hasta su fase, sin dejar un hueco en Hoy.

## B. Gráficas avanzadas y fáciles de interpretar
**Reglas para todas:**
- El título dice la conclusión, no el tema: "La fase folicular es la que más varía", no "Duración de las fases".
- Desde el pulido, el orden y la forma de cada gráfica están en [diseño](diseno.md); si algo de abajo difiere, vale aquello.
- Primero una vista simple que se entienda en 5 segundos; el detalle aparece al tocar.
- Debajo, dos textos cortos: "Cómo leerla" y "En la práctica" (para qué sirve al atender o interpretar un caso).
- Etiquetas junto a cada elemento, no en una leyenda aparte. Nunca dependas solo del color.
- Se manejan con dedo, ratón y teclado, a 360 px sin desplazamiento lateral. Incluyen una tabla o texto equivalente para lector de pantalla.
- SVG propio y ligero, sin librerías de gráficas. Cargan solo al abrir la lección, funcionan sin internet y respetan "reducir movimiento".
- Los datos van en un archivo de la lección, cada uno con su fuente y el apartado exacto. Lo que no tenga respaldo no se muestra. Si es un esquema, lo dice y no muestra cifras inventadas.

**Construye solo estas tres para "Ciclo menstrual":**
1. **Ciclo interactivo:** sustituye al gráfico actual. Al deslizar por el ciclo se ve a la vez la fase del ovario, la del endometrio y si cada hormona está baja, en ascenso, alta o en descenso, con una frase de lo que ocurre. Se puede mostrar u ocultar cada hormona. Tres casos para comparar: ciclo de 28 días, ciclo largo y ciclo sin ovulación.
2. **Variación de las fases:** promedio y margen del 95 % de las fases folicular y lútea, con los datos reales de Bull, en la misma escala de días.
3. **Rangos de duración:** compara 24 a 38 días (FIGO) con 21 a 35 y permite ver dónde caen ciclos de ejemplo de 22, 28, 37 y 40 días.

Crea piezas reutilizables para "curvas" y "rangos". En docs/contenido.md explica cuándo conviene cada tipo de gráfica en lecciones futuras (curvas, rangos, línea de tiempo, algoritmo de decisión, comparación, esquema anatómico), sin construir los que no se usan.

## C. Sección nueva: Práctica
Queda en el menú entre Temario y Repasar: Hoy, Temario, Práctica, Repasar, Progreso. Comprueba que las cinco quepan a 360 px y con texto al 200 %.

**Diferencia con Repasar, visible en la app:** en Práctica elijo yo el tema; en Repasar la app me trae lo que necesito recuperar.

**Recorrido:**
1. Elijo nivel y uno o varios temas, o "Todos los disponibles". Los temas sin preguntas salen "En preparación".
2. Elijo cuántas preguntas: 5, 10, 20 o Personalizado, que abre una hoja con botones − y +, deslizador y número editable, de 1
   al total disponible. Si hay menos que una opción, se desactiva y dice cuántas hay ("Hay 15 disponibles"). Recuerda la última
   elección.
3. Respondo una por pantalla: elijo una opción y pulso "Comprobar", para evitar toques accidentales.
4. **Si acierto:** lo confirma con una justificación breve.
   **Si fallo:** muestra mi respuesta, la correcta, por qué es correcta, por qué la mía no lo es, la fuente y un enlace a la parte exacta de la lección.
5. Al final: aciertos, resultado por tema, lista de falladas con su justificación y botones "Repetir las falladas" y "Nueva práctica".

**Reglas:**
- Opciones en orden aleatorio. Las justificaciones nunca dicen "la opción A".
- Tono respetuoso al fallar: sin sonidos, rojo a pantalla completa ni frases de reproche. Acierto y error se distinguen con icono y texto, además del color.
- Si salgo a mitad, puedo continuar o descartar la práctica.
- Las falladas pasan a Repasar. El dorado de la portada no cambia: mide lecciones completadas. Progreso muestra aparte "Aciertos en Práctica" por nivel y tema.
- Migración nueva de IndexedDB. La copia exportada incluye estos datos y las copias antiguas siguen sirviendo, con prueba.

**Banco de preguntas:**
- Archivo `practica.json` por lección. Cada pregunta lleva: id, tema, nivel, dificultad, tipo, enunciado, 4 opciones con una sola correcta, justificación de cada opción, fuentes y sección de la lección.
- Escribe 15 para "Ciclo menstrual": 5 de conceptos, 6 de casos clínicos y 4 de interpretar una gráfica. No repitas las 8 de memoria.
- Opciones creíbles y de largo similar. Sin "todas las anteriores", "ninguna de las anteriores" ni trucos de redacción.
- Usa solo datos de la lección verificada. Si un caso necesita otro dato, búscalo, cítalo y avísame.
- El validador rechaza preguntas sin una única correcta, sin justificación en cada opción o sin fuente.
- El banco lleva su propio estado `borrador` hasta que yo lo apruebe, y no aparece en la app publicada antes.

## D. Entrega de la Fase 3
1. Dos pull requests: primero diseño, dibujos y gráficas; después Práctica. Detente entre uno y otro.
2. El primero incluye una tabla con cada dato de las gráficas, su fuente y apartado, y la prueba de desplazamiento con la CPU a 6x.
3. `npm run comprobar` y pruebas a 360, 768 y 1280 px, teclado, texto al 200 %, sin internet y migración.
4. Capturas del final de cada página con el menú visible, de los libros al 0, 25, 50 y 100 %, de cada gráfica y del recorrido completo de Práctica, con un acierto y un fallo. Añade una tabla con pregunta, respuesta correcta y fuente exacta para que yo la revise.
5. Actualiza CLAUDE.md, docs/contenido.md, docs/diseno.md y docs/avance.md solo donde cambie algo.
