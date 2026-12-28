# Arquitectura

## Estructura
- `src/features/`: una carpeta por sección; no se importan entre sí.
- `src/ui/`: componentes compartidos. `src/data/`: datos y contenido. `src/styles/`: tokens, base y movimiento.
- `scripts/`: validador, conversión de lecciones y control de peso.
- `content/<materia>/temario.md`: lecciones previstas.
- `content/<materia>/<nivel>/<leccion>/`: lecciones ([formato](contenido.md)).

El índice "si cambias X, edita Y" está en [CLAUDE.md](../CLAUDE.md).

## Contenido
Al compilar, `scripts/compilar.ts` une el temario con las lecciones **verificadas** y convierte cada una en un archivo
JSON con su estructura (`src/data/leccion.ts`). La app solo recibe la lista; el texto se descarga al abrir la lección
y queda guardado para usarla sin internet.

Los borradores solo se ven con `npm run dev`. `VER_BORRADORES=1` los incluye en una compilación local de prueba; la
publicación no usa esa opción.

Las gráficas interactivas son datos (`graficas.json`), no código: `src/data/grafica.ts` define su forma y
`scripts/reglas-graficas.ts` impide compilar un dato sin fuente y apartado.

Lectura en tres capas separadas: estructura (`src/data/leccion.ts`), lógica (`src/features/leccion`) y apariencia
(`src/ui/lectura` y `src/styles`). Para comparar diseños basta con cambiar la última.

## Datos
- IndexedDB, base `medi-app`, solo desde `src/data/bd.ts`.
- `recuerdos`: una fila por pregunta practicada. `ajustes`: último nivel y "Efecto vidrio".
- `lecturas` (versión 2): punto de lectura de cada lección y si se respondieron todas sus preguntas.
- Lección completada: `terminada` guardada o todas sus preguntas respondidas, aunque alguna se fallara
  (`src/data/avance.ts`). No se pierde después. Se calcula con los datos de siempre, así que no necesitó migración.
- Lecciones completadas y preguntas recordadas son medidas separadas.
- La versión es el número de migraciones de `src/data/esquema.ts`. Se añaden al final; nunca se editan.
- `materia` se conserva en `recuerdos` para no migrar. Lo de las materias retiradas (`RETIRADAS`) se ignora al importar.
- Si cambia un almacén, `leerCopia` debe seguir aceptando las copias anteriores, con una prueba por versión.
- Importar revisa el archivo, ofrece descargar lo actual y reemplaza todo en una sola transacción.

## Instalación y actualización
`vite-plugin-pwa` guarda la app para abrirla sin internet. Con una versión nueva aparece un aviso; la página
solo se recarga al pulsar "Actualizar".

## Decisiones

| Decisión | Motivo |
| --- | --- |
| Rutas con `#` | GitHub Pages no admite rutas propias de la app |
| Base `/medi-app/` | Debe ser igual al nombre del repositorio; si cambia, edita `vite.config.ts` |
| `vite-plugin-pwa` con `workbox-build` y `workbox-window` | Guarda y actualiza archivos de forma fiable; las dos últimas las exige la primera |
| Conversión propia de Markdown | Admite solo lo que usan las lecciones, ocurre al compilar y evita una dependencia |
| `@types/node` | Tipos para los scripts; no llega a la app |
| Sin `@preact/preset-vite` | Vite ya compila Preact; evita instalar Babel |
| Gráficas propias en SVG | Dos piezas pequeñas que se descargan aparte; evita una librería |
| Pruebas con `node --test` | Viene con Node; no añade dependencias |
| JavaScript inicial menor de 100 KB | Lo comprueba `npm run peso` en cada publicación |
