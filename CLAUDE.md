# Medi App: reglas de trabajo

App web instalable para estudiar medicina. Quien la usa no programa: explica todo en español sencillo y breve.
Antes de empezar, lee [docs/avance.md](docs/avance.md) y haz solo la fase actual.

## Reglas
- Lee y edita solo lo necesario. No repitas código en el chat. Resumen final de máximo 8 líneas.
- Un archivo, una responsabilidad; unas 200 líneas como máximo.
- Una feature no importa archivos de otra. Lo compartido va en `src/ui` o `src/data`.
- Colores, tamaños y tiempos salen de `src/styles/tokens.css`. Solo se anima `transform` y `opacity`.
- IndexedDB se usa únicamente desde `src/data/bd.ts`. No edites una migración ya publicada: añade otra.
- No inventes contenido médico, porcentajes ni lecciones. Sigue [docs/contenido.md](docs/contenido.md).
- Dependencia nueva: justifícala en una línea en [docs/arquitectura.md](docs/arquitectura.md).
- Nunca subas claves, datos personales ni copias del progreso.
- Accesibilidad: contraste AA, 44 px táctiles, teclado completo y texto al 200 %.
- Trabaja en una rama y abre un pull request. No lo fusiones.
- Antes de entregar: `npm run comprobar` y actualizar `docs/avance.md`.

## Si cambias X, edita Y

| Cambio | Archivo |
| --- | --- |
| Nombre de la app o aviso médico | `src/config.ts` |
| Color, tamaño, espacio, tiempo | `src/styles/tokens.css` |
| Materias o niveles | `src/data/materias.ts` (y su color en tokens, su dibujo en `src/ui/Dibujo.tsx`) |
| Títulos, orden o lecciones previstas | `content/<materia>/temario.md` |
| Texto, gráfico o preguntas de una lección | `content/<materia>/<nivel>/<leccion>/` |
| Apariencia de lectura y preguntas | `src/ui/lectura/` y `src/styles/` |
| Punto de lectura, ronda de preguntas | `src/features/leccion/` |
| Portada o estampado dorado | `src/ui/Portada.tsx`, `src/ui/portada.css`, `src/ui/Dibujo.tsx` |
| Menú o barra inferior | `src/ui/Navegacion.tsx` |
| Direcciones | `src/ui/enlaces.ts` y `src/rutas.ts` |
| Pantalla nueva | `src/features/<nombre>/` y `src/app.tsx` |
| Qué cuenta como recordado | `src/data/avance.ts` |
| Qué propone Hoy | `src/data/estudio.ts` y `src/features/hoy/Propuesta.tsx` |
| Datos guardados | `src/data/esquema.ts` (migración) y `src/data/copia.ts` (formato de copia) |
| Exportar o importar | `src/features/progreso/` |
| Aviso de versión nueva | `src/ui/AvisoActualizacion.tsx` |
| Reglas de las lecciones | `scripts/reglas.ts`, su prueba y `docs/contenido.md` |
| Qué lecciones llegan a la app | `scripts/compilar.ts` |
| Ruta base, instalación, sin internet | `vite.config.ts` |
| Icono | `public/icono.svg` (y las versiones PNG) |
| Publicación | `.github/workflows/publicar.yml` |
