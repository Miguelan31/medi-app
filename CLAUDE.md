# Medi App: reglas de trabajo

App web instalable para estudiar medicina. Quien la usa no programa: explica todo en español sencillo y breve.
Antes de empezar, lee [docs/avance.md](docs/avance.md) y haz solo la fase actual.

## Reglas
- Lee y edita solo lo necesario. No repitas código en el chat. Resumen final de máximo 8 líneas.
- Un archivo, una responsabilidad; unas 200 líneas como máximo.
- Una feature no importa archivos de otra. Lo compartido va en `src/ui` o `src/data`.
- Colores, tamaños y tiempos salen de `src/styles/tokens.css`. Solo se anima `transform` y `opacity`
  (tres excepciones: el trazo dorado de `src/ui/portada.css`, el alto de `src/ui/Desplegable.tsx` y la entrada de `src/entrada/`).
- IndexedDB se usa únicamente desde `src/data/bd.ts`. No edites una migración ya publicada: añade otra.
- No inventes contenido médico, porcentajes ni lecciones. Sigue [docs/contenido.md](docs/contenido.md).
- Dependencia nueva: justifícala en una línea en [docs/arquitectura.md](docs/arquitectura.md).
- Nunca subas claves, datos personales ni copias del progreso.
- Antes de tocar animaciones, lee [docs/errores.md](docs/errores.md).
- Revisa toda animación cuadro a cuadro, incluido su cierre.
- Registra en `docs/errores.md` cada error nuevo.
- Accesibilidad: contraste AA, 44 px táctiles, teclado completo y texto al 200 %.
- Trabaja en una rama y abre un pull request. No lo fusiones.
- Antes de entregar: `npm run comprobar` y actualizar `docs/avance.md`.

## Si cambias X, edita Y

| Cambio | Archivo |
| --- | --- |
| Nombre de la app o aviso médico | `src/config.ts` |
| Color, tamaño, espacio, tiempo | `src/styles/tokens.css` (los colores, en los dos modos) |
| Claro, oscuro y automático | `src/data/apariencia.ts`, `src/ui/tema.ts` y `src/arranque.js` (primer dibujo) |
| Contraste y colores fuera de tokens | `scripts/contraste.ts` y `scripts/colores.test.ts` |
| Niveles | `src/data/materias.ts` (y su tono en tokens) |
| Módulos: nombres y orden | `src/data/modulos.ts` y `content/ginecologia-obstetricia/temario.md` |
| Qué puntos cubre cada lección, y su estado | `docs/cobertura.md` (lo revisa `scripts/cobertura.ts`) |
| Lección siguiente y módulo que se abre solo | `src/data/orden.ts` |
| Aviso de lección sin revisar | `src/data/revision.ts` y `src/features/leccion/SinRevisar.tsx` |
| Tipos de fuente | `src/data/leccion.ts` y `docs/fuentes.md` |
| Títulos, orden, módulo o lecciones previstas | `content/ginecologia-obstetricia/temario.md` |
| Texto, gráficas (`graficas.json`) o preguntas de una lección | `content/ginecologia-obstetricia/<nivel>/<leccion>/` |
| Banco de preguntas de Práctica, o aprobarlo | `content/.../<leccion>/practica.json` y `docs/contenido.md` |
| Pantallas de Práctica | `src/features/practica/`; la pregunta y su corrección, en `src/ui/pregunta/` |
| Variantes de una pregunta: cuál sale | `src/data/versiones.ts`; sus reglas, en `docs/contenido.md` |
| Cuestionario a medida y frases de cada tema | `src/data/cuestionario.ts`, `src/data/dominio.ts` y `src/ui/memoria/` |
| Prueba del cuestionario, las variantes y Progreso | `scripts/navegador/cuestionario.js` |
| Cuándo vuelve una pregunta, plazo máximo, conversión de lo anterior | `src/data/repaso.ts` |
| Hora a la que cambia el día de estudio | `src/data/dia.ts` |
| Qué toca hoy, tope diario, minutos y cuentas del repaso | `src/data/agenda.ts` |
| Pantallas de Repasar y ronda en curso | `src/features/repasar/` y `src/data/ronda.ts` |
| Prueba de la migración y de dos pestañas | `scripts/navegador/repaso.js` |
| Cómo se arma una práctica, tipos y cantidad | `src/data/practica.ts` y `src/data/sesion.ts` |
| Gráfica dentro de una pregunta | `src/ui/lectura/graficas/FiguraPregunta.tsx` |
| Ilustración de un tema | `content/.../<leccion>/<id>.svg` y `.webp`, `docs/ilustraciones/` y `docs/contenido.md` |
| Cómo se ve o se carga una ilustración | `src/ui/lectura/Ilustracion.tsx` e `ilustracion.css` |
| Cómo se divide un tema en partes, y qué cuenta como leído | `src/data/partes.ts` |
| Portada del tema, una parte y "Tema completado" | `src/features/leccion/PortadaTema.tsx`, `ParteTema.tsx` y `FinTema.tsx` |
| Dibujos numerados y sus reglas | `scripts/reglas-numeros.ts` y `docs/contenido.md` |
| Filas de una tabla y recuadro "En la consulta" | `src/ui/lectura/Filas.tsx`, `filas.css` y `src/data/trozos.ts` |
| Prueba de la lectura en el navegador | `scripts/navegador/lectura.js` |
| Impresión | `src/features/leccion/usePapel.tsx` y `src/styles/imprimir.css` (el modo oscuro es solo de pantalla en tokens) |
| Apariencia de lectura y preguntas | `src/ui/lectura/` y `src/styles/` |
| Punto de lectura, ronda de preguntas, paso a la siguiente lección | `src/features/leccion/` |
| Fila plegable de fuentes | `src/ui/lectura/FuentesPlegables.tsx` |
| Portada o dorado | `src/ui/Portada.tsx`, `src/ui/portada.css`, `src/ui/Dibujo.tsx` |
| Trazos del dibujo, su encuadre o su versión pequeña | `src/ui/dibujos.ts` (se mide con `scripts/centrado.js`) |
| Cómo funciona una gráfica interactiva | `src/ui/lectura/graficas/` y `src/data/grafica.ts` |
| Gráficas para explorar, esquemas y retos | `src/ui/lectura/graficas/explorar/` y `esquemas/`, `src/data/explorar.ts` y `esquemas.ts`, `scripts/reglas-explorar.ts` y `reglas-esquemas.ts`. Qué modelo usar: `docs/contenido.md`; se prueban con `scripts/navegador/explorar.js` |
| Menú flotante, su indicador o una sección nueva | `src/ui/Navegacion.tsx` |
| Animación al cambiar de pantalla | `src/styles/transiciones.css` y `src/ui/transicion.ts` |
| Prueba cuadro a cuadro de las animaciones | `scripts/cuadros/`, `scripts/navegador/tamano.js` y `docs/errores.md` |
| Estado presionado al tocar | `src/styles/base.css` y `--presionado` en tokens |
| Posición y foco al ir y volver | `src/navegacion.ts` |
| Volver a Hoy tras un rato fuera, y "Sigue donde estabas" | `src/data/regreso.ts` (tiempo y guardado), `src/sitio.ts` (cómo se nombra) y `src/features/hoy/Regreso.tsx`; se prueba con `scripts/navegador/regreso.js` |
| Hojas y ventanas, y Atrás con una abierta | `src/ui/Dialogo.tsx` y `src/ui/atras.ts` |
| Secciones desplegables | `src/ui/Desplegable.tsx` |
| Cuándo se esconde el menú, espacio inferior, tinte del fondo | `src/ui/flotante.ts` |
| Espacio de la barra de desplazamiento | `src/ui/barra.ts` y `src/styles/base.css` |
| Vidrio y su versión sólida | `src/styles/vidrio.css`, tokens y `src/data/vidrio.ts` |
| Barra con el botón de las preguntas | `src/ui/BarraAccion.tsx` |
| Direcciones | `src/ui/enlaces.ts` y `src/rutas.ts` |
| Pantalla nueva | `src/features/<nombre>/` y `src/app.tsx` |
| Qué cuenta como tema completado | `src/data/partes.ts`, `src/data/avance.ts`, `src/features/leccion/useAvance.ts` y `usePuntoLectura.ts` |
| Gráficas de Progreso | `src/features/progreso/`; la actividad por día, en `src/data/actividad.ts` |
| Apariencia, vidrio, tope de repasos y copia | `src/features/ajustes/` |
| Qué propone Hoy | `src/data/estudio.ts` y `src/features/hoy/Propuesta.tsx` |
| Datos guardados | `src/data/esquema.ts` (migración) y `src/data/copia.ts` (formato de copia) |
| Exportar o importar | `src/features/ajustes/` |
| Aviso de versión nueva | `src/ui/AvisoActualizacion.tsx` |
| Reglas de las lecciones | `scripts/reglas.ts`, `scripts/reglas-registro.ts`, `scripts/reglas-graficas.ts`, `scripts/reglas-practica.ts`, su prueba y `docs/contenido.md` |
| Qué lecciones llegan a la app | `scripts/compilar.ts` |
| Ruta base, instalación, sin internet | `vite.config.ts` |
| Icono | `scripts/iconos.js` (dibuja los SVG y los PNG con los colores de tokens) |
| Entrada animada | `src/entrada/` (se pone en `index.html` con `scripts/colores.ts`) |
| Publicación | `.github/workflows/publicar.yml` |
