# Contenido: formato y verificación

Cada lección vive en `content/<materia>/<nivel>/<leccion>/` con `leccion.md`, `preguntas.json` y, si hace falta, `graficas.json` y `practica.json`. La materia y los niveles válidos están
en [`src/data/materias.ts`](../src/data/materias.ts).

## Temario

`content/<materia>/temario.md` lista las lecciones previstas de cada nivel, por módulo (`### 1. Nombre`) y en orden: `1. id | Título`.
Ese es el orden recomendado: de él sale "Siguiente lección". Son 101 lecciones en 16 módulos. Es una
**propuesta basada en programas universitarios comparables, no el programa oficial de la U.D.C.A**. Para cambiar
títulos, orden o lecciones previstas solo se tocan esos archivos. Si la lección ya está escrita, su encabezado debe
coincidir; el validador avisa. No cambies el `id` de una lección publicada: el progreso guardado depende de él.

## Cobertura
[cobertura.md](cobertura.md) dice qué punto explica cada lección. Un punto se explica una vez; las demás lecciones lo enlazan con
`[texto](leccion:id)`. Al escribir una lección, llena el apartado y el estado de sus puntos. El validador avisa si algo no coincide.

## Lección molde

[Ciclo menstrual](../content/ginecologia-obstetricia/basico/ciclo-menstrual/leccion.md) es el modelo. Orden: qué vas a
poder explicar, idea central, desarrollo, valores normales, errores frecuentes y resumen en 5 puntos. La app añade las
fuentes de cada parte y, al final, las preguntas. Entre 10 y 14 minutos, términos definidos la primera vez y párrafos cortos.

## Lectura por partes
Vale para todos los temas, también los futuros. Cada `##` es una página; "Qué vas a poder explicar" se une a "Idea central".
- El dibujo va justo antes de lo que explica.
- Se numera cuando al menos tres filas de una lista o tabla coinciden con sus partes: `![Pie](ilustracion:id numerada)`, justo antes de ella. Los números del SVG
  usan la clase `il-num-t` y siguen el orden de las filas. Una fila que no está en el dibujo termina en `{sin-numero}`.
- `numerada compara`: se leen todos los encabezados, para tablas que comparan condiciones.
- `{en-fila}` en el primer encabezado de una tabla lo repite en cada fila, si el nombre solo no se entiende ("FSH: Alta").
- Lo clínico va siempre en su recuadro: un subtítulo que empieza por "Utilidad clínica", o un párrafo que empieza por `**Utilidad clínica:**`,
  `**Signo de alarma:**` o `**Paso de seguridad:**`.

## leccion.md

```
---
id: nombre-de-la-carpeta
titulo: Título de la lección
materia: ginecologia-obstetricia
nivel: basico
orden: 1
minutos: 8
estado: borrador
revisado: 2026-01-31
fuentes: id-fuente-1, id-fuente-2
---
Afirmación importante [^id-fuente-1].

Cifra, dosis, criterio diagnóstico o ley [^id-fuente-1][^id-fuente-2] {critico}
```

- `estado`: `borrador` o `verificado`. La app publicada solo muestra las verificadas.
- `fuentes`: identificadores del [registro de fuentes](fuentes.md).
- Se admite: `##` apartado, `###` subtítulo, párrafos, listas `-` y `1.`, tablas, `**negrita**` y gráficos.
- Ilustración: `![Pie](ilustracion:id)`, con `id.svg` (los nombres y las líneas, como texto real, y una sola `<image href="id.webp">`)
  e `id.webp` (el dibujo, 300 KB como máximo) en la carpeta de la lección. El `<title>` del SVG es el texto alternativo. Usa las clases `il-*`
  de `src/ui/lectura/ilustracion.css`. Los scripts que las dibujan están en `docs/ilustraciones/`.
- Gráfico: `![Pie visible](archivo.svg)`, con el SVG en la misma carpeta. Debe ser propio, llevar `<title>` y `<desc>`,
  usar las clases `g-*` de `src/ui/lectura/grafico.css` y leerse a 360 px.
- Gráfica interactiva: `![Descripción](grafica:id)`, con ese `id` en `graficas.json`.
- Enlace a otra lección: `[texto](leccion:id)`. Si aún no está publicada, se lee "en preparación".
- `[^id]` enlaza la fuente. `{critico}` marca el párrafo o punto que contiene un dato crítico.

## preguntas.json

```json
[{
  "id": "unico-en-la-leccion", "tipo": "comprension",
  "pregunta": "…", "respuesta": "…", "explicacion": "…", "fuentes": ["id-fuente-1"], "seccion": "id-del-apartado"
}]
```

`tipo` es `comprension` o `aplicacion`. El molde usa 5 y 3. `seccion` es el apartado o subtítulo que la explica. No cambies el `id` de una pregunta publicada.

## practica.json
Banco de la sección Práctica: `{ "estado": "borrador", "preguntas": [...] }`. Su `estado` es independiente del de la lección: en
`borrador` no sale en la app publicada. Los campos están en [`src/data/practica.ts`](../src/data/practica.ts):

- `id`, `tema` (id de la lección), `nivel`, `dificultad` (`baja`, `media`, `alta`), `tipo` (`concepto`, `caso`, `grafica`), `enunciado`.
- `opciones`: cuatro, con una sola `"correcta": true`. Cada una lleva `porque`: por qué lo es o por qué no.
- `fuentes`, de las que cita la lección, y `seccion`: el id del apartado o subtítulo que lo explica.
- `grafica`, solo en ese tipo: qué parte de `graficas.json` se ve y una `descripcion` que no revele la respuesta.

Reglas: solo datos de la lección verificada; si las fuentes difieren, el enunciado nombra el criterio ("según FIGO"); los casos
piden interpretar, no tratar; no se repiten las preguntas de memoria. Las opciones se mezclan: ninguna justificación dice "la opción A".
El validador revisa el banco también en borrador. Rechaza además "todas las anteriores", una correcta más larga que las otras tres
y cifras sin dos fuentes. No cambies el `id` de una pregunta ni de una opción publicadas.

### Variantes
Cada pregunta de Práctica lleva `variantes`: otras formas de preguntar **la misma idea**, para que la respuesta no se aprenda de memoria. La app muestra primero
las que no se han visto. Son obligatorias en las lecciones nuevas; `npm run validar` dice en cuáles faltan.

- Al menos 4, que con la original suman 5 versiones. De esas 5, al menos 2 son casos clínicos.
- Cada una lleva `id` (`v1`, `v2`…, sin cambiarlo después), `tipo` (`concepto` o `caso`), `enunciado` y sus cuatro `opciones` con `porque`. `dificultad`, `fuentes`
  y `seccion`, solo si cambian: si faltan, valen las de la pregunta.
- Cambia de verdad: otra paciente, otro dato, la pregunta al revés, un error que corregir. No basta con cambiar la edad o el nombre.
- La respuesta correcta no se escribe igual en todas, y las opciones falsas también cambian.
- Un caso trae solo lo necesario para decidir y sus cifras son compatibles con la lección. Pide interpretar, no tratar.
- `"borrador": true` en cada variante nueva: no sale en la app publicada hasta que se apruebe, aunque el banco ya esté `verificado`. Al aprobarla se quita.

## graficas.json

Un objeto con una gráfica por `id`; los campos están en [`src/data/grafica.ts`](../src/data/grafica.ts) y el ejemplo en
la lección molde. Todas llevan `titulo` (la conclusión, no el tema), `leer`, `practica` y `practicaRespaldo`.
- `curvas`: `visibles` dice qué series se ven al empezar. Un caso con `comparar` muestra solo dos barras: la primera banda y la
  de `referencia`, con la parte que cambia marcada con `resalta`.
- `rangos`: con `ejemplos`, se desliza un valor y la app escribe la frase; sin ellos, `frase` y `fraseRespaldo`.

**Regla principal:** cada estado, fase, rango y frase lleva `respaldo` con la `fuente` y la `seccion` exacta. Lo que no
tenga respaldo no se muestra, y la gráfica lo dice. Una curva termina donde termina su respaldo. Si es un
esquema, `esquema: true` lo avisa junto al dibujo y la nota lo explica.

| Para mostrar | Gráfica | Estado |
| --- | --- | --- |
| Algo que cambia en el tiempo, por momentos | `curvas` | Disponible |
| Cuánto varía algo, o un valor frente a varios rangos | `rangos` | Disponible |
| Valores normales de varios parámetros | `parametros` | Disponible |
| Un proceso por etapas, sobre un dibujo | `etapas` | Disponible |
| Si algo es normal o se estudia, según lo que se ve y lo que se cuenta | `decidir` | Disponible |
| Cuántas de cada 100, con dos formas de medirlo | `proporcion` | Disponible |
| Hasta cuándo sirve cada opción | `plazos` | Disponible |
| Cerrar el tema respondiendo | `reto` | Disponible |
| Qué hacer según el caso, con más de dos salidas | Algoritmo de decisión | Crear cuando una lección la necesite |
| Diferencias entre dos o más cuadros | Tabla de comparación | Usar una tabla |
| Dónde está una estructura, un proceso o una maniobra | Ilustración fija | `ilustracion:id` |

Los valores normales de varios parámetros van en una gráfica `parametros`: qué se mira, sus zonas y una sola normal por escala. Un rango con `ejemplos` lleva `quien` y
`fuera` (cómo llama a lo menor y a lo mayor), con las palabras de su fuente.

### Gráficas para explorar y reto
Los campos están en [`src/data/explorar.ts`](../src/data/explorar.ts). Los ejemplos: `camino` (VPH), `flujo` (Flora vaginal), `eficacia` y `si-falla` (Métodos anticonceptivos).

- **Se mueve una sola cosa** y se ve qué cambia. Si hay que explicar cómo se usa, son dos gráficas.
- El `titulo` dice la conclusión en una frase que se pueda recordar. Debajo del dibujo, dos renglones como máximo.
- La app arma sola "Ver todo junto", que es lo que sale en papel: no se escribe aparte. La tabla del texto se queda, con sus citas.
- Cada tema termina con un `reto`, al final de "Resumen en 5 puntos": `elegir` (una correcta sobre un dibujo), `clasificar` (dos grupos, de 5 a 8 cartas) o
  `marcar` (todas las que apliquen). Pide aplicar, no recordar una frase. Cada `porque` es de una o dos frases y sirve también a quien acertó. No guarda nada ni cuenta en los repasos.
- `etapas` y el reto `elegir` usan `<imagen>.webp`, en la carpeta de la lección: una tira con un cuadro cuadrado por etapa, de 300 KB como máximo, sin texto dentro.
- `objeto` nombra un dibujo de `src/ui/lectura/graficas/objetos/`, compartido por todos los temas: WebP de 560 × 560, transparente, de unos 25 KB. Reutiliza los que hay.
  Si falta uno, no lo dibujes en SVG: anótalo en `docs/avance.md` como "dibujo pendiente", con lo que debe verse.

No pongas una gráfica si una frase o una tabla lo explica igual de bien.

## Ilustraciones
- Toda lección lleva ilustraciones fijas junto al texto que explican: una por cada estructura, proceso, relación o maniobra que
  cueste imaginar. Nada decorativo.
- Si falta alguna, la lección se entrega con un esquema limpio y se anota en [avance.md](avance.md) como "ilustración pendiente",
  con lo que debe mostrar y los nombres que lleva.
- Ningún nombre de la figura puede contradecir la lección. Si pasa, la figura no se publica.

## Lección completa
Cubre todos sus puntos de [cobertura.md](cobertura.md) con profundidad universitaria: explica el porqué, no solo define.
- Anatomía y fisiología: estructura, relaciones, función y utilidad clínica. En anatomía, las ilustraciones deben ser
  propias, exactas, rotuladas y contrastadas con la fuente.
- Enfermedades, los que correspondan: definición, epidemiología, causas, fisiopatología, clínica, diagnóstico y diferencial,
  tratamiento, complicaciones, seguimiento, prevención, signos de alarma y cuándo remitir.
- 8 preguntas de memoria y 15 de Práctica. Tablas legibles a 360 px.
- Si pasa de 20 minutos, se divide; no se recorta.

## Fuentes, por prioridad
1. Colombia: MinSalud, INS, guías de práctica clínica nacionales y normas vigentes.
2. Guías oficiales: OMS, FIGO, CDC, NICE, RCOG, ACOG, SMFM e ISUOG.
3. Revisiones sistemáticas y artículos revisados por pares en PubMed, PMC o Cochrane.
4. Material educativo: OpenStax Anatomy and Physiology 2e, StatPearls, Endotext y Manual MSD para profesionales.

Comprueba siempre si hay una versión más reciente. Ya confirmadas:
- La Resolución 3280 de 2018 se cita con sus cambios, incluida la Resolución 1575 de 2026.
- Elegibilidad anticonceptiva: OMS, sexta edición, 2025.
- Hemorragia posparto: guía de OMS, FIGO e ICM, 2025 (NCBI, NBK619233).

## Reglas de verificación
1. Cada afirmación importante enlaza su fuente.
2. Se cita solo lo leído, con el apartado exacto. Un resumen o un buscador no basta. No se inventan autores, años, DOI ni enlaces.
3. Cifras, dosis, criterios diagnósticos y leyes: dos fuentes independientes, o la norma o guía original. Si no se logra, no se publica.
   Dos capítulos que copian el mismo estudio no son independientes.
4. Si las guías difieren, se muestran ambas con país y año. Para la práctica en Colombia se destaca la colombiana vigente.
5. Si un dato se vio en otra parte, se escribe "según X, recogido en Y" y se cita Y.
6. Un dato que varía entre fuentes se da con su margen y sus fuentes, o se deja fuera.
7. Si una fuente no se puede abrir, se dice y se usa otra. No se evitan captchas ni muros de pago.
8. Redacción propia: no se copian textos ni imágenes ni se suben libros. Williams, Berek, Guyton, Robbins y Katzung solo se citan si
   se leyó legalmente el texto.
9. Antes de entregar, cada dato crítico se relee contra su fuente en una segunda pasada.
10. Lecciones y bancos quedan en `borrador` hasta que la persona responsable los apruebe.
11. Cada cita debe respaldar por sí sola la frase a la que acompaña.
12. Un dato clínico incluye el paso de seguridad previo: descartar embarazo, signos de alarma o cuándo estudiar un hallazgo.
13. Ninguna opción incorrecta debe poder descartarse sin saber del tema.

## Qué comprueba el validador
`npm run validar` falla si una lección verificada tiene campos, fuentes o fecha ausentes o incorrectos; lugar distinto
al del temario; gráficos ausentes; ilustraciones sin su `.svg` o su `.webp`, o de más de 300 KB; números de un dibujo sin su fila, o filas sin su número; datos de una gráfica sin fuente y apartado; citas sin registrar o fuentes sin citar; datos críticos sin respaldo suficiente;
cifras o leyes sin marcar, también en las respuestas; o preguntas
incompletas. A los borradores solo les avisa, salvo que fallen la carpeta, el `id` o el `estado`.
También avisa si una lección lleva más de 24 meses sin revisión (la app lo muestra al abrirla) y si un punto de la cobertura queda sin lección.

**Límite:** comprueba la forma, no la verdad. No sabe si una fuente dice lo que se le atribuye ni reconoce todos los
datos críticos. Antes de poner `verificado`, una persona debe leer las fuentes.
