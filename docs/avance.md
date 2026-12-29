# Avance

**Fase actual:** 3, pull request B: sección Práctica, lista para revisar. Falta que apruebes las 15 preguntas.

## Hecho en la fase 3, pull request B
- Sección Práctica: nivel, temas y cantidad, corrección inmediata, resultado por tema y continuar o descartar.
- Banco de 15 preguntas de "Ciclo menstrual" en `borrador`: **no aparece en la app publicada**. Mientras tanto, Práctica dice
  "En preparación". Para aprobarlo se cambia `estado` a `verificado` en su `practica.json`.
- Las falladas pasan a Repasar y Progreso muestra "Aciertos en Práctica". El dorado no cambia.
- Datos versión 3 y copias de las versiones 1 y 2 compatibles, con pruebas.

## Hecho en el pulido
- El dibujo de la materia queda centrado en las portadas de Temario y Progreso.
- Corregido el destello al cambiar de apartado; la pantalla que sale se va antes de que entre la otra ([errores](errores.md)).
- Al tocar, un estado presionado propio en lugar del recuadro azul de Android.
- Solo Ginecología y Obstetricia: un tomo por nivel y el Temario directo. El progreso guardado se conserva.
- Pantallas, hojas, desplegables y menú con transiciones que se pueden interrumpir. Atrás cierra la hoja abierta.
- El fondo llega al borde derecho en computador, también con barras de desplazamiento clásicas.
- Cada gráfica en una sola tarjeta. La curva de LH termina en el último momento con respaldo.

## Hecho en la fase 3, pull request A
- Menú, barras y hojas flotantes con vidrio, su versión sólida y la opción "Efecto vidrio".
- Dibujos nuevos, dorado por lecciones completadas y marco al 100 %, conservando los datos guardados.
- Hoy, Temario, lectura, preguntas y Progreso según Figma, en celular, tableta y computador.
- Tres gráficas interactivas en "Ciclo menstrual", con fuente y apartado de cada dato. La lección quedó `verificado`.

## Pendiente de la fase 3
- Probar las transiciones, el vidrio y el teclado en pantalla en un celular real, y las gráficas con un lector de pantalla.
- Revisar y aprobar el banco de preguntas de Práctica.

## Hecho en la fase 2
- Temario de Ginecología (68 lecciones previstas) y avance por nivel.
- Lección piloto "Ciclo menstrual", con 8 preguntas.
- Pantalla de lectura, citas, punto de lectura, preguntas de memoria y repetición desde Repasar.

## Hecho en la fase 1
- Documentación, estructura, sistema visual, icono y componentes base.
- Hoy, Temario, Repasar, Progreso, Buscar y vista de materia, para celular y computador.
- Datos en el dispositivo, con exportar e importar una copia.
- Validador de contenido con pruebas, uso sin internet, aviso de versión nueva y publicación automática.

## Fases siguientes (no empezar sin aprobación)
1. Repetición espaciada con ts-fsrs en Repasar.
2. Racha que perdona días.
3. Contenido de los tres niveles.

Más adelante: modo oscuro.
