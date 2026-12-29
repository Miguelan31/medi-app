# Contenido: formato y verificación

Cada lección vive en `content/<materia>/<nivel>/<leccion>/` con `leccion.md`, `preguntas.json` y, si hace falta, `graficas.json` y `practica.json`. La materia y los niveles válidos están
en [`src/data/materias.ts`](../src/data/materias.ts).

## Temario

`content/<materia>/temario.md` lista las lecciones previstas de cada nivel, en orden: `1. id | Título`. Es una
**propuesta basada en programas universitarios comparables, no el programa oficial de la U.D.C.A**. Para cambiar
títulos, orden o lecciones previstas solo se tocan esos archivos. Si la lección ya está escrita, su encabezado debe
coincidir; el validador avisa. No cambies el `id` de una lección publicada: el progreso guardado depende de él.

## Lección molde

[Ciclo menstrual](../content/ginecologia-obstetricia/basico/ciclo-menstrual/leccion.md) es el modelo. Orden: qué vas a
poder explicar, idea central, desarrollo, valores normales, errores frecuentes y resumen en 5 puntos. La app añade al
final las fuentes y las preguntas. Entre 10 y 14 minutos, términos definidos la primera vez y párrafos cortos.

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
- Gráfico: `![Pie visible](archivo.svg)`, con el SVG en la misma carpeta. Debe ser propio, llevar `<title>` y `<desc>`,
  usar las clases `g-*` de `src/ui/lectura/grafico.css` y leerse a 360 px.
- Gráfica interactiva: `![Descripción](grafica:id)`, con ese `id` en `graficas.json`.
- `[^id]` enlaza la fuente. `{critico}` marca el párrafo o punto que contiene un dato crítico.

## preguntas.json

```json
[{
  "id": "unico-en-la-leccion", "tipo": "comprension",
  "pregunta": "…", "respuesta": "…", "explicacion": "…", "fuentes": ["id-fuente-1"]
}]
```

`tipo` es `comprension` o `aplicacion`. El molde usa 5 y 3. No cambies el `id` de una pregunta publicada.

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

## graficas.json

Un objeto con una gráfica por `id`; los campos están en [`src/data/grafica.ts`](../src/data/grafica.ts) y el ejemplo en
la lección molde. Todas llevan `titulo` (la conclusión, no el tema), `leer`, `practica` y `practicaRespaldo`.
- `curvas`: `visibles` dice qué series se ven al empezar. Un caso con `comparar` muestra solo dos barras: la primera banda y la
  de `referencia`, con la parte que cambia marcada con `resalta`.
- `rangos`: con `ejemplos`, cada valor lleva su `frase`; sin ellos, `frase` y `fraseRespaldo`.

**Regla principal:** cada estado, fase, rango y frase lleva `respaldo` con la `fuente` y la `seccion` exacta. Lo que no
tenga respaldo no se muestra, y la gráfica lo dice. Una curva termina donde termina su respaldo. Si es un
esquema, `esquema: true` lo avisa junto al dibujo y la nota lo explica.

| Para mostrar | Gráfica | Estado |
| --- | --- | --- |
| Algo que cambia en el tiempo, por momentos | `curvas` | Disponible |
| Valores normales o cuánto varía algo | `rangos` | Disponible |
| Hechos o etapas en orden | Línea de tiempo | Crear cuando una lección la necesite |
| Qué hacer según el caso | Algoritmo de decisión | Crear cuando una lección la necesite |
| Diferencias entre dos o más cuadros | Tabla de comparación | Usar una tabla |
| Dónde está una estructura | Esquema anatómico | SVG propio en la carpeta |

No pongas una gráfica si una frase o una tabla lo explica igual de bien.

## Reglas de verificación
1. Cada afirmación importante enlaza su fuente.
2. Cifras, dosis, criterios diagnósticos y leyes exigen dos fuentes, o una sola si es la norma oficial original.
3. Prioridad: OMS, FIGO, MinSalud Colombia, Instituto Nacional de Medicina Legal, Asociación Médica Mundial, leyes en
   sitios oficiales, revisiones de PubMed y libros universitarios abiertos.
4. Si dos guías difieren, se muestran ambas con país y año.
5. Si algo no se puede verificar, no se publica.
6. Se cita solo lo leído. Si un dato se vio en otra parte, se escribe "según X, recogido en Y" y se cita Y.
7. Un dato que varía entre fuentes se da con su margen y sus fuentes, o se deja fuera.
8. Redacción propia; no se copian textos con derechos de autor.

## Qué comprueba el validador
`npm run validar` falla si una lección verificada tiene campos, fuentes o fecha ausentes o incorrectos; lugar distinto
al del temario; gráficos ausentes; datos de una gráfica sin fuente y apartado; citas sin registrar o fuentes sin citar; datos críticos sin respaldo suficiente;
cifras o leyes sin marcar, también en las respuestas; o preguntas
incompletas. A los borradores solo les avisa, salvo que fallen la carpeta, el `id` o el `estado`.

**Límite:** comprueba la forma, no la verdad. No sabe si una fuente dice lo que se le atribuye ni reconoce todos los
datos críticos. Antes de poner `verificado`, una persona debe leer las fuentes.
