# Fase 3: gráficas interactivas y sección Práctica
Empieza solo cuando yo haya fusionado el pull request 2 y te pase el enlace de Figma con el diseño elegido.

## A. Diseño
- Hay tres propuestas en Figma y yo elijo una. No diseñes alternativas ni cambies el estilo por tu cuenta.
- Lee solo los marcos que te enlace. Traduce sus valores a los tokens existentes; no copies el código que genere Figma.
- Aplica el diseño en `src/styles` y `src/ui`. Si algo de Figma rompe contraste, tamaño táctil o rendimiento, dímelo antes de cambiarlo.

## B. Gráficas avanzadas y fáciles de interpretar
**Reglas para todas:**
- El título dice la conclusión, no el tema: "La fase folicular es la que más varía", no "Duración de las fases".
- Primero una vista simple que se entienda en 5 segundos; el detalle aparece al tocar.
- Debajo, dos textos cortos: "Cómo leerla" y "En la práctica" (para qué sirve al atender o interpretar un caso).
- Etiquetas junto a cada elemento, no en una leyenda aparte. Nunca dependas solo del color.
- Se manejan con dedo, ratón y teclado, a 360 px sin desplazamiento lateral. Incluyen una tabla o texto equivalente para lector de pantalla.
- SVG propio y ligero, sin librerías de gráficas. Cargan solo al abrir la lección, funcionan sin internet y respetan "reducir movimiento".
- Los datos van en un archivo de la lección, con su fuente. Si es un esquema, lo dice y no muestra cifras inventadas.

**Construye solo estas tres para "Ciclo menstrual":**
1. **Ciclo interactivo:** sustituye al gráfico actual. Al deslizar por el ciclo se ve a la vez la fase del ovario, la del endometrio y si cada hormona está baja, en ascenso, alta o en descenso, con una frase de lo que ocurre. Se puede mostrar u ocultar cada hormona. Tres casos para comparar: ciclo de 28 días, ciclo largo y ciclo sin ovulación.
2. **Variación de las fases:** promedio y margen del 95 % de las fases folicular y lútea, con los datos reales de Bull, en la misma escala de días.
3. **Rangos de duración:** compara 24 a 38 días (FIGO) con 21 a 35 y permite ver dónde caen ciclos de ejemplo de 22, 28, 37 y 40 días.

Crea piezas reutilizables para "curvas" y "rangos". En docs/contenido.md explica cuándo conviene cada tipo de gráfica en lecciones futuras (curvas, rangos, línea de tiempo, algoritmo de decisión, comparación, esquema anatómico), sin construir los que no se usan.

## C. Sección nueva: Práctica
Queda en el menú entre Temario y Repasar: Hoy, Temario, Práctica, Repasar, Progreso. Comprueba que las cinco quepan a 360 px y con texto al 200 %.

**Diferencia con Repasar, visible en la app:** en Práctica elijo yo el tema; en Repasar la app me trae lo que necesito recuperar.

**Recorrido:**
1. Elijo la materia: Ginecología y Obstetricia, Medicina legal, Ética médica o Historia de la medicina.
2. Elijo nivel y uno o varios temas, o "Todos los disponibles". Los temas sin preguntas salen "En preparación".
3. Elijo cuántas preguntas: 5, 10 o todas. Por defecto, 10 o las que haya.
4. Respondo una por pantalla: elijo una opción y pulso "Comprobar", para evitar toques accidentales.
5. **Si acierto:** lo confirma con una justificación breve.
   **Si fallo:** muestra mi respuesta, la correcta, por qué es correcta, por qué la mía no lo es, la fuente y un enlace a la parte exacta de la lección.
6. Al final: aciertos, resultado por tema, lista de falladas con su justificación y botones "Repetir las falladas" y "Nueva práctica".

**Reglas:**
- Opciones en orden aleatorio. Las justificaciones nunca dicen "la opción A".
- Tono respetuoso al fallar: sin sonidos, rojo a pantalla completa ni frases de reproche. Acierto y error se distinguen con icono y texto, además del color.
- Si salgo a mitad, puedo continuar o descartar la práctica.
- Las falladas pasan a Repasar. El porcentaje de la portada no cambia: sigue midiendo lo recordado. Progreso muestra aparte "Aciertos en Práctica" por materia y tema.
- Migración nueva de IndexedDB. La copia exportada incluye estos datos y las copias antiguas siguen sirviendo, con prueba.

**Banco de preguntas:**
- Archivo `practica.json` por lección. Cada pregunta lleva: id, tema, nivel, dificultad, tipo, enunciado, 4 opciones con una sola correcta, justificación de cada opción, fuentes y sección de la lección.
- Escribe 15 para "Ciclo menstrual": 5 de conceptos, 6 de casos clínicos y 4 de interpretar una gráfica. No repitas las 8 de memoria.
- Opciones creíbles y de largo similar. Sin "todas las anteriores", "ninguna de las anteriores" ni trucos de redacción.
- Usa solo datos de la lección verificada. Si un caso necesita otro dato, búscalo, cítalo y avísame.
- El validador rechaza preguntas sin una única correcta, sin justificación en cada opción o sin fuente.
- El banco lleva su propio estado `borrador` hasta que yo lo apruebe, y no aparece en la app publicada antes.

## D. Entrega de la Fase 3
1. Plan de máximo 12 líneas y espera mi aprobación.
2. Rama nueva desde `main`. Haz dos pull requests: primero diseño y gráficas; después Práctica. Detente entre uno y otro.
3. `npm run comprobar` y pruebas a 360, 768 y 1280 px, teclado, texto al 200 %, sin internet y migración.
4. Capturas de cada gráfica y del recorrido completo de Práctica, con un acierto y un fallo. Añade una tabla con pregunta, respuesta correcta y fuente exacta para que yo la revise.
5. Actualiza CLAUDE.md, docs/contenido.md, docs/diseno.md y docs/avance.md solo donde cambie algo.
