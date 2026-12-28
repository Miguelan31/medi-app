# Contenido: formato y verificación

Cada lección vive en `content/<materia>/<nivel>/<leccion>/` con dos archivos. Las materias y niveles válidos están
en [`src/data/materias.ts`](../src/data/materias.ts).

## leccion.md

```
---
id: nombre-de-la-carpeta
titulo: Título de la lección
materia: etica-medica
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
- `[^id]` enlaza la fuente. `{critico}` marca el párrafo o punto que contiene un dato crítico.

## preguntas.json

```json
[{ "id": "unico", "pregunta": "…", "respuesta": "…", "fuentes": ["id-fuente-1"] }]
```

## Reglas de verificación
1. Cada afirmación importante enlaza su fuente.
2. Cifras, dosis, criterios diagnósticos y leyes exigen dos fuentes, o una sola si es la norma oficial original.
3. Prioridad: OMS, FIGO, MinSalud Colombia, Instituto Nacional de Medicina Legal, Asociación Médica Mundial, leyes en
   sitios oficiales, revisiones de PubMed y libros universitarios abiertos.
4. Si dos guías difieren, se muestran ambas con país y año.
5. Si algo no se puede verificar, no se publica.
6. Redacción propia; no se copian textos con derechos de autor.

## Qué comprueba el validador
`npm run validar` falla si una lección verificada tiene campos, fuentes o fecha ausentes o incorrectos; citas sin
registrar o fuentes sin citar; datos críticos sin respaldo suficiente; cifras o leyes sin marcar; o preguntas
incompletas. A los borradores solo les avisa, salvo que fallen la carpeta, el `id` o el `estado`.

**Límite:** comprueba la forma, no la verdad. No sabe si una fuente dice lo que se le atribuye ni reconoce todos los
datos críticos. Antes de poner `verificado`, una persona debe leer las fuentes.
