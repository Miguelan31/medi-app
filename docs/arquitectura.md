# Arquitectura

## Estructura
- `src/features/`: una carpeta por sección; no se importan entre sí.
- `src/ui/`: componentes compartidos. `src/data/`: datos y contenido. `src/styles/`: tokens, base y movimiento.
- `scripts/`: validador, índice de lecciones y control de peso.
- `content/<materia>/<nivel>/<leccion>/`: lecciones ([formato](contenido.md)).

El índice "si cambias X, edita Y" está en [CLAUDE.md](../CLAUDE.md).

## Contenido
Al compilar, `scripts/indice-lecciones.ts` crea una lista con las fichas de las lecciones **verificadas**. Los
borradores nunca entran en la app. El texto de cada lección se cargará al abrirla (fase 2).

## Datos
- IndexedDB, base `medi-app`, solo desde `src/data/bd.ts`.
- `recuerdos`: una fila por pregunta practicada. `ajustes`: pares clave y valor, como la última materia abierta.
- La versión es el número de migraciones de `src/data/esquema.ts`. Se añaden al final; nunca se editan.
- Si cambia un almacén, `leerCopia` debe seguir aceptando las copias de versiones anteriores.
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
| `@types/node` | Tipos para los scripts; no llega a la app |
| Sin `@preact/preset-vite` | Vite ya compila Preact; evita instalar Babel |
| Pruebas con `node --test` | Viene con Node; no añade dependencias |
| JavaScript inicial menor de 100 KB | Lo comprueba `npm run peso` en cada publicación |
