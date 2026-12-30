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

El banco de Práctica (`practica.json`) se compila en un archivo aparte y tiene su propio `estado`: sin aprobar no sale, aunque
la lección esté publicada. Se descarga al empezar la primera práctica del tema y queda guardado.

Las gráficas interactivas son datos (`graficas.json`), no código: `src/data/grafica.ts` define su forma y
`scripts/reglas-graficas.ts` impide compilar un dato sin fuente y apartado.

Lectura en tres capas separadas: estructura (`src/data/leccion.ts`), lógica (`src/features/leccion`) y apariencia
(`src/ui/lectura` y `src/styles`). La lección se descarga entera y `src/data/partes.ts` la divide: cada parte tiene su dirección, `#/leccion/<id>/leer/<parte>`.
 Para comparar diseños basta con cambiar la última.

Los módulos (`src/data/modulos.ts`) solo ordenan y agrupan: no forman parte del `id` ni de los datos guardados. El orden del
temario decide la lección siguiente y el módulo que se abre solo (`src/data/orden.ts`). `scripts/cobertura.ts` compara
[cobertura.md](cobertura.md) con el temario y las lecciones; no llega a la app.

## Navegación
`src/navegacion.ts` prepara la pantalla, la cambia dentro de una transición y devuelve la posición y el foco. El progreso y
la lección abierta quedan en memoria para que la pantalla aparezca completa. Una hoja abierta añade una entrada al
historial y la quita al cerrarse; la ventana sigue activa hasta que esa entrada desaparece.

## Datos
- IndexedDB, base `medi-app`, solo desde `src/data/bd.ts`.
- `recuerdos`: una fila por pregunta practicada. `ajustes`: último nivel, última elección en Práctica y "Efecto vidrio".
- `lecturas` (versión 2): punto de lectura de cada lección y si el tema quedó completado (`terminada`). `vistos`, opcional: apartados ya vistos.
  Las partes leídas salen de ellos (`src/data/partes.ts`), también con datos y copias anteriores: no hizo falta migrar. Al guardar se unen con lo que haya en la base.
- `intentos` y `sesiones` (versión 3): última respuesta a cada pregunta de Práctica y la práctica en curso, con el orden de sus
  opciones. Van aparte de `recuerdos` para que Práctica no complete lecciones ni cambie el dorado.
- Tema completado: `terminada`, que se guarda al leerlo hasta el 100 % y no se pierde. Antes contaba responder todas las preguntas: al abrir la
  app, o al importar una copia antigua, eso se marca una vez (ajuste `completado-al-leer`). No necesitó migración.
- Las ilustraciones (`.webp`) se copian con su huella en el nombre y entran en la caché de instalación (unos 2,6 MB).
- `repasos` (versión 4): próxima fecha de cada pregunta respondida, con la clave `tipo/leccion/pregunta`. La migración convierte `recuerdos` e
  `intentos`; las copias anteriores pasan por la misma conversión (`convertir`, en `src/data/repaso.ts`).
- `actividad` (versión 5): una fila por día de estudio con preguntas, aciertos y partes leídas, para las gráficas de Progreso. Se suma en la misma transacción que
  guarda la respuesta. La migración recupera lo que se puede saber de antes: la última respuesta a cada pregunta y el día en que se completó cada tema (`completada`).
- `versiones`, en `intentos`: qué variantes de una pregunta ya se vieron, de la más antigua a la última. El avance y el repaso son de la pregunta, no de la variante.
- Si una migración falla, la base queda en su versión anterior, la app sigue con ella y lo intenta de nuevo al volver a abrirla.
- Una pregunta que ya no está en el contenido conserva su fila, pero no se muestra ni se cuenta.
- Temas completados y repaso son medidas separadas: el repaso no toca `terminada`.
- La versión es el número de migraciones de `src/data/esquema.ts`. Se añaden al final; nunca se editan.
- `materia` se conserva en `recuerdos` para no migrar. Lo de las materias retiradas (`RETIRADAS`) se ignora al importar.
- Si cambia un almacén, `leerCopia` debe seguir aceptando las copias anteriores, con una prueba por versión.
- Importar revisa el archivo, ofrece descargar lo actual y reemplaza todo en una sola transacción.
- El último sitio (`medi-app-regreso`) va en `localStorage`, como la copia rápida de la apariencia: es de cada dispositivo y no viaja en la copia.

## Repaso espaciado
- `src/data/repaso.ts` es el único archivo que usa `ts-fsrs`. Sin pasos de minutos ni azar, plazo máximo de 180 días y "Otra vez" siempre mañana.
- Las fechas son días de estudio en texto (`src/data/dia.ts`): cambian a las 4 a. m. del dispositivo y no se mueven al viajar.
- El mismo día, acertar otra vez no cambia la fecha; fallar la deja para mañana.
- El próximo repaso se calcula dentro de la transacción que guarda la respuesta: con dos pestañas no se duplica ni se pisa.
- `src/data/agenda.ts` decide qué toca hoy, el tope y las cuentas de Progreso. El tope cuenta las preguntas a las que les tocaba (`tocaba`).
- `src/data/dominio.ts` decide la frase de cada tema y `src/data/cuestionario.ts` qué trae un cuestionario a medida: lo fallado, lo que toca, lo nuevo y lo sabido.
- `src/data/versiones.ts` elige la variante: una que no se haya visto; vistas todas, la más antigua. Nunca la última si hay otra.
- `src/data/ronda.ts` guarda en memoria la ronda en curso, para ir a la lección y volver a la misma pregunta.

## Instalación y actualización
`vite-plugin-pwa` guarda la app para abrirla sin internet. Con una versión nueva aparece un aviso; la página
solo se recarga al pulsar "Actualizar".

## Prueba de estrés
Con Playwright, sobre `npm run build`, 1.400 repeticiones: fuentes (400, con las cuatro formas de cerrar), secciones (400),
lección y preguntas (100), gráficas (300) y toques rápidos (200); más 50 con "reducir movimiento" y 50 sin View Transitions.
A 360 y 1280 px, con y sin vidrio, con CPU normal y a 4x. Tras cada una: consola, duplicados, opacidad, posición, foco, menú e
historial; al final, memoria y nodos. El guion no se guarda: para repetirla, pide "la prueba de estrés de arquitectura.md".

Las pruebas cuadro a cuadro de las animaciones y del cambio de modo sí se guardan, en `scripts/cuadros/` ([cómo usarla](errores.md)).
La de la migración del repaso, su fallo a mitad y dos pestañas: `npm run build && node scripts/navegador/repaso.js`. 
La de la lectura recorre todas las partes de todas las lecciones: `npm run build && node scripts/navegador/lectura.js`. Ninguna entra en `npm run comprobar`, porque necesitan Chromium.

## Decisiones

| Decisión | Motivo |
| --- | --- |
| Rutas con `#` | GitHub Pages no admite rutas propias de la app |
| Base `/medi-app/` | Debe ser igual al nombre del repositorio; si cambia, edita `vite.config.ts` |
| `vite-plugin-pwa` con `workbox-build` y `workbox-window` | Guarda y actualiza archivos de forma fiable; las dos últimas las exige la primera |
| Conversión propia de Markdown | Admite solo lo que usan las lecciones, ocurre al compilar y evita una dependencia |
| `ts-fsrs` 5.4.2, fija | Algoritmo de repaso probado, gratuito y sin conexión; la versión 6 arrastra otro paquete |
| `@types/node` | Tipos para los scripts; no llega a la app |
| Sin `@preact/preset-vite` | Vite ya compila Preact; evita instalar Babel |
| Gráficas propias en SVG | Dos piezas pequeñas que se descargan aparte; evita una librería |
| Pruebas con `node --test` | Viene con Node; no añade dependencias |
| JavaScript inicial menor de 100 KB | Lo comprueba `npm run peso` en cada publicación |
