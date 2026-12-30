# Avance

**Fase actual:** contenido, tanda 2: los siete temas que cierran el Básico, revisados y con el estándar de gráficas, tablas y retos.
**Después:** los dibujos pendientes de la tanda 2 y, con aviso, el nivel intermedio.

## Tanda 2, tema por tema
Cada tema: lección `verificado`, 8 preguntas de memoria y 15 de Práctica con 5 versiones. Si la sesión se corta, se sigue por el primero sin terminar.

| Tema | Estado |
| --- | --- |
| 1. `semiologia-terminologia-obstetrica` | Aprobado, `verificado` |
| 2. `diagnostico-embarazo-edad-gestacional` | Aprobado, `verificado` |
| 3. `cambios-maternos-embarazo` | Aprobado, `verificado` |
| 4. `desarrollo-fisiologia-fetal` | Aprobado, `verificado` |
| 5. `nutricion-medicamentos-embarazo` | Aprobado, `verificado` |
| 6. `etapas-mecanismos-parto` | Aprobado, `verificado` |
| 7. `signos-alarma-ginecologicos-obstetricos` | Aprobado, `verificado` |

### Gráficos pendientes de la tanda 2
Las gráficas principales ya están. Estas son para una segunda vuelta: la lección se entiende sin ellas. Los dibujos nuevos se pintan con `docs/ilustraciones/lote6.py`.

**Tema 1, `semiologia-terminologia-obstetrica`.** Todos en esquema: contorno del abdomen y feto simplificado, con ropa o manta, sin cuerpos desnudos.
- `altura-uterina-referencias` ("Altura uterina"). Idea: dónde está el fondo a las 12, 16 y 20 semanas, y entre qué puntos va la cinta. Evita medir desde el ombligo. Nombres: borde de arriba del pubis, ombligo, fondo uterino, cinta por la curva. Datos: 12, apenas sobre el pubis; 16, a mitad de camino; 20, en el ombligo. Fuentes: `msd-obstetrica`, `sp-leopold`, `glowm-crecimiento`. Conviene moverla: deslizar las semanas.
- `leopold-cuatro` ("Las maniobras de Leopold"). Idea: dónde van las manos y qué busca cada maniobra. Evita aprenderlas de memoria sin saber para qué sirven. Nombres: primera (fondo), segunda (lados: espalda, y brazos y piernas), tercera (sobre el pubis), cuarta (hacia la pelvis, mirando a los pies). Fuentes: `sp-leopold`, `msd-presentacion`. Conviene tocarla: pasar de una a otra.
- `decubito-lateral` ("Antes de tocar: permiso y postura"). Idea: de lado, el útero deja de apretar la vena cava. Evita dejarla boca arriba cuando se marea. Nombres: útero, vena cava, columna, lado izquierdo. Fuente: `sp-hipotension-supina`. Basta fija, con dos posturas lado a lado.

**Tema 2, `diagnostico-embarazo-edad-gestacional`.** Líneas, calendarios y esquemas simples; ninguno necesita mostrar un cuerpo.
- `dos-relojes-semanas` ("Cómo se cuentan las semanas"). Idea: la edad gestacional empieza a contar unas 2 semanas antes de la fecundación. Evita restar o sumar 2 semanas al revés. Nombres: primer día de la última regla (semana 0), fecundación (día 14 de un ciclo de 28), fecha probable de parto (280 días desde la regla, 266 desde la fecundación). Fuentes: `acog-700`, `msd-obstetrica`, `sp-fecha-parto`. Conviene moverla: deslizar el día y leer las dos cuentas.
- `rueda-fecha-parto` ("La fecha probable de parto"). Idea: la fecha sale de la última regla y se corre si los ciclos regulares no son de 28 días. Evita sumar 280 días a todas por igual. Nombres: última regla, duración del ciclo, fecha probable. Datos: 280 días más la diferencia con 28; ejemplo del 1 de junio de 2026 con ciclos de 21, 28 y 35 (1, 8 y 15 de marzo de 2027). Fuentes: `msd-obstetrica`, `sp-fecha-parto`. Conviene moverla: cambiar la fecha y el ciclo.

**Tema 3, `cambios-maternos-embarazo`.** Curvas y esquemas de órganos sueltos; ninguno necesita mostrar un cuerpo.
- `presion-embarazo` ("La presión baja un poco y luego vuelve"). Idea: la bajada es pequeña y la línea nunca se acerca a 140/90. Evita llamar normal a una presión alta. Nombres: sistólica, diastólica, semanas, límite de 140/90. Datos (valores centrales): 114/70 en la semana 12, 113/69 cerca de la 19, 121/78 en la 40. Fuente: `green-2020`; el límite, `nice-ng133` y `res-3280-2018`. Conviene tocarla: elegir la semana y ver los dos números.

**Tema 4, `desarrollo-fisiologia-fetal`.** Esquemas de vasos, órganos sueltos y líneas de tiempo; ninguno necesita mostrar un cuerpo.
- `ciclo-liquido-amniotico` ("El líquido amniótico"). Idea: el feto orina, traga y vuelve a orinar. Evita memorizar causas sueltas de mucho o poco líquido. Nombres: orina, pulmón, deglución, bolsa. Fuentes: `sp-liquido-amniotico`, `sp-oligohidramnios`, `sp-polihidramnios`. Conviene tocarla: frenar un paso y ver si el líquido sube o baja.
- `antes-y-despues-de-nacer` ("Qué cambia al nacer"). Idea: baja la resistencia del pulmón, sube la del cuerpo y los atajos dejan de funcionar. Evita creer que se sellan de inmediato. Nombres: los tres atajos, cierre funcional, cierre anatómico y lo que queda de cada uno. Datos: los plazos de la tabla. Fuentes: `sp-conducto-arterioso`, `neonatal-essentials`, `chakkarapani-2023`. Conviene moverla: pasar de antes a después.
- `menos-movimientos-que-hacer` ("Si se mueve menos"). Idea: ante un cambio, se va ese mismo día, y otra vez si se repite. Evita esperar, tomar algo dulce o confiar en el latido. Nombres: noto un cambio, voy a urgencias, me revisan, vuelve a pasar. Fuentes: `rcog-movimientos`, `nhs-movimientos`, `nice-ng201`, `res-3280-2018`. Basta fija.

**Tema 5, `nutricion-medicamentos-embarazo`.** Líneas de tiempo, balanzas y objetos sueltos; ninguno necesita mostrar un cuerpo.
- `alimentos-cambiar` ("Alimentos que conviene evitar"). Idea: casi todo se resuelve cocinando, lavando o eligiendo pasteurizado. Evita prohibir de más. Nombres: queso campesino (calentar), leche (pasteurizada), carne y huevo (bien cocidos), verduras (lavar), pez espada (cambiar por sardina). Fuentes: `cdc-alimentos-embarazo`, `cdc-toxoplasmosis`, `nhs-alimentos-evitar`, `fda-pescado`. Conviene tocarla: cada alimento muestra su cambio.
- `balanza-medicamento` ("Cómo se valora un medicamento"). Idea: hay dos riesgos, tomarlo y no tratar la enfermedad. Evita el "suspéndalo todo". Nombres: riesgo del medicamento, riesgo de no tratar, semana, dosis y datos. Fuente: `cdc-medicamentos-embarazo`. Conviene moverla: cambiar un peso y ver la balanza.

**Tema 6, `etapas-mecanismos-parto`.** Pelvis ósea, útero y feto simplificados; ninguno necesita mostrar un cuerpo desnudo.
- `signos-desprendimiento-placenta` ("El alumbramiento"). Idea: tres señales avisan que la placenta se soltó. Evita tirar del cordón antes de tiempo. Nombres: chorro de sangre, cordón más largo, útero redondo y firme, placenta. Fuentes: `sp-parto-normal`, `nice-ng235`. Basta fija: antes y después.
- `cordon-visible-postura` ("Si se ve el cordón"). Idea: con la cadera en alto, el bebé pesa menos sobre el cordón. Evita sentarla, dejarla de pie o tocar el cordón. Nombres: codos y pecho en el suelo, cadera en alto; de lado, almohadas bajo la cadera. Silueta con ropa. Fuentes: `rcog-prolapso-cordon`, `sp-prolapso-cordon`. Basta fija, con las dos posturas.

**Tema 7, `signos-alarma-ginecologicos-obstetricos`.** Figuras sencillas y vestidas; ninguno necesita mostrar un cuerpo desnudo.
- `cinco-preguntas-urgencia` ("Cinco preguntas, siempre en el mismo orden"). Idea: primero se mira cómo está ella y después se busca la causa. Evita empezar por el síntoma más llamativo. Nombres: cómo se ve; signos vitales; ¿embarazo?; cuánto sangra; cómo es el dolor. Datos: los de la lección. Fuentes: `msd-dolor-pelvico`, `msd-sangrado-vaginal`. Conviene tocarla: cada paso abre qué se pregunta.
- `convulsion-de-lado` ("Presión alta y convulsión"). Idea: de lado, algo blando bajo la cabeza y nada en la boca. Evita sujetarla o meterle algo entre los dientes. Nombres: de lado; boca hacia el suelo; algo blando bajo la cabeza; objetos apartados; reloj; 123. Datos: ninguno numérico. Fuentes: `cdc-convulsiones`, `sp-eclampsia`. Basta fija.

## Tanda 1, tema por tema
Cada tema: lección, 8 preguntas de memoria y 15 de Práctica con 5 versiones. Si la sesión se corta, se sigue por el primero sin terminar.

| Tema | Estado |
| --- | --- |
| 1. `pubertad-desarrollo` | Aprobado, `verificado` |
| 2. `sindrome-premenstrual` | Aprobado, `verificado` |
| 3. `metodos-anticonceptivos` | Aprobado, `verificado` |
| 4. `flora-vaginal-conceptos-its` | Aprobado, `verificado` |
| 5. `vph-carcinogenesis-prevencion` | Aprobado, `verificado` |

### Ilustraciones pendientes de la tanda 1
Solo dos, en Métodos anticonceptivos, que la lección todavía no usa. Objetos sueltos, sobre fondo liso, sin genitales ni personas:
- `condon-partes`, en "El condón externo": un condón sin desenrollar, visto de lado. Nombres: Punta ("se aprieta para sacar el aire"), Aro enrollado ("se desenrolla
  hasta la base") y Empaque ("fecha y sin roturas"). Fuentes: `cdc-condon-externo` y `cdc-its-prevencion`.
- `barreras-internas`, en "Otros métodos de barrera": tres objetos en fila, a la misma escala. Nombres: Condón interno (bolsa con dos aros), Aro interno (el del extremo
  cerrado, "va dentro"), Aro externo (el del extremo abierto, "queda fuera"), Diafragma (copa ancha de borde flexible) y Capuchón cervical (copa más pequeña).
  Fuentes: `cdc-condon-interno` y `msd-barrera`.

## Hecho en el estándar de gráficas y tablas
- Un modelo para cada tipo de contenido y tres formatos de tabla. Cómo elegir: "Qué modelo usar" y "Estándar de tablas", en `docs/contenido.md`.
- Aplicado a los 12 temas publicados: ya no queda ningún esquema plano y el validador no admite nuevos.
- Los 12 temas terminan con un reto.
- **Falta probar en un celular real.**

## Hecho en Práctica, Repasar, Progreso y Ajustes
- Práctica: módulos o temas sueltos, cinco tipos de preguntas y cantidad propia. Repasar: lo de hoy en grande y "Tus temas" con una frase cada uno.
- Cuestionario a medida desde Repasar o Progreso, con el número que se quiera. Al final dice qué cambió, y todo se actualiza.
- Progreso con tres gráficas y Ajustes aparte. Los módulos del Temario ya no llevan rayitas.
- Actividad por día (versión 5 de los datos). Lo de antes se recupera hasta donde se guardó; las copias antiguas siguen sirviendo.
- La app ya turna variantes de cada pregunta. Las 105 preguntas tienen 5 versiones: los cuatro lotes están aprobados. Son 420 variantes, la mitad casos clínicos.
- Las preguntas de memoria no llevan variantes.
- **Falta probar en un celular real.**

## Hecho en el Temario nuevo
- Arriba, el tomo y "Sigue donde vas"; debajo, los niveles y los módulos con una rayita por tema. Al elegir un módulo salen sus temas.
- Lo que falta por publicar, en una sola fila. Los módulos ya no llevan número y la lista de partes no cuenta los dibujos.
- Las portadas llevan el nombre del nivel en cursiva, también en Hoy y en "Tema completado".

## Hecho en la entrada animada y el icono
- Icono nuevo: un fonendo con cara feliz. Los libros conservan su dibujo de línea.
- Entrada animada con el mismo fonendo al abrir, al recargar y al volver tras 30 minutos fuera. Se salta con un toque.
- **Falta probar en un celular real:** fluidez, icono instalado y barra del sistema.

## Hecho en la lectura por partes
- Cada apartado es una página, con portada del tema, índice, tramos de avance y barra de anterior y siguiente.
- Siete dibujos numerados, con el mismo número en su lista o tabla; el validador lo comprueba. Las demás tablas se leen como filas.
- Lo clínico, en un recuadro siempre visible. Los textos, las citas y las preguntas no cambiaron.
- Lo ya leído y lo completado se conservan, también con copias antiguas. Se imprime el tema entero y seguido.

## Hecho en el motor de estudio
- Cada pregunta respondida, de memoria o de Práctica, tiene su próxima fecha (`ts-fsrs`). Lo que ya se había respondido se convirtió.
- Preguntas de memoria con Otra vez, Difícil, Bien y Fácil. En Práctica, acertar es Bien y fallar es Otra vez.
- Repasar con tope diario y falladas una vez más al final. Hoy propone una sola cosa. Progreso muestra lo que se recuerda y lo que toca.
- Desde una pregunta, un toque lleva al apartado que la explica, y se vuelve a la misma. Las 56 de memoria ya indican su apartado (falta que las revise alguien).

## Hecho en ilustraciones y tema completado
- 37 ilustraciones fijas en las siete lecciones. Reemplazan a los esquemas; las gráficas interactivas siguen. Se ven sin conexión.
- Un tema queda completado al leerlo hasta el 100 % y ver todos sus apartados; saltar desde el índice no lo completa. Las preguntas pasan a ser repaso. Lo que ya estaba completado se conserva,
  también al importar una copia antigua.
- "Tema completado" con el dorado de su nivel, una sola vez.
- Impresión con colores claros, sin menú ni barras y con las figuras enteras.
- **Ilustraciones pendientes:** ninguna en las siete lecciones publicadas.

## Hecho en fuentes desplegables y siguiente lección
- "Fuentes" plegada al final de las siete lecciones, con su número. Recuerda si estaba abierta mientras la app siga abierta.
- Fila "Siguiente lección" bajo las preguntas; en la última publicada, "Volver al temario". No marca nada como completado.
- El porcentaje de lectura ya no cuenta las fuentes.
- En Práctica, la corrección pliega las fuentes si pasan de 3 (hoy, dos preguntas de "Ciclo menstrual").
- A 360 px, cada lección mide entre 1.476 y 4.340 px menos.

## Hecho en la nueva marca y el modo oscuro
- Paleta Ciruela y Leche en claro y oscuro, `--marca` separada de `--materia`, y versiones sin vidrio, con menos transparencia y con
  más contraste en los dos modos.
- "Apariencia" en Progreso: Automático, Claro y Oscuro. Viaja en la copia y las copias antiguas siguen sirviendo.
- Icono, manifiesto y pantalla de arranque nuevos.
- Pruebas nuevas: ningún color fuera de tokens, contraste en ambos modos y `scripts/cuadros/tema.js` (arranque y cambio de modo).
- Un valor ajustado: `--dorado-barra` en claro, de #A56A12 a #A46911, para pasar de 2,99 a 3,03 sobre la barra vacía.
- **Falta probar en un celular real:** pantalla de arranque instalada, barra del sistema e icono.

## Hecho en el grupo 1 (módulo 2 y semiología, `verificado`)
- Tres lecciones: Embriología del aparato genital (14 min), Fecundación, implantación y placenta (17 min) e Historia clínica
  y examen ginecológico (18 min). Cada una con 8 preguntas de memoria y 15 de Práctica. Cubren 16 puntos.
- Nueve esquemas SVG propios, revisados a 360 px.
- Norma colombiana leída: Ley 1751 de 2015 y Resoluciones 13437 de 1991, 1995 de 1999 y 3280 de 2018. Guías: ACOG 754 y 796 (solo el
  resumen abierto) y NICE NG12.
- La embriología indica siempre desde cuándo se cuentan las semanas.
- Lecciones y bancos aprobados el 29 dic 2026. Salen en la app publicada al fusionar.
- **Por vigilar:** la edad de tamización de mama en Colombia puede cambiar (consenso de octubre de 2026, aún sin leer). La lección
  de historia clínica y su banco siguen la Resolución 3280 de 2018; si cambia la norma, hay que actualizar ambos.

## Hecho en la fase 4, parte 2 (módulo 1, `verificado`)
- Tres lecciones: Anatomía pélvica y genital (20 min), Anatomía y fisiología de la mama (14 min) y Eje
  hipotálamo-hipófisis-ovario (14 min). Cada una con 8 preguntas de memoria y 15 de Práctica.
- Siete esquemas SVG propios, legibles a 360 px. Colores de tejidos en `src/ui/lectura/grafico.css`.
- 42 fuentes nuevas, leídas en OpenStax, PMC, American Family Physician y la descarga oficial de NCBI. Los datos críticos se releyeron contra su fuente.
- Lecciones y bancos aprobados el 29 dic 2026, después de seis correcciones. Salen en la app publicada al fusionar.
- Tres reglas nuevas en [contenido](contenido.md): cita suficiente por sí sola, paso de seguridad y opciones creíbles.

## Grupos siguientes, en orden
Los grupos 2 y 3 fueron la tanda 1, y los grupos 4 a 6 son la tanda 2.

Con eso termina el nivel básico. Después sigue el intermedio, módulo por módulo.

## Hecho en la fase 4, parte 1
- 101 lecciones previstas en 16 módulos, con una prueba que cuenta por nivel y por módulo. Se conservan los `id` y el progreso.
- [Cobertura](cobertura.md): 222 puntos, cada uno con su lección, apartado y estado, revisados por el validador.
- Temario por módulos desplegables, con el siguiente ya abierto; "Siguiente lección" al terminar, con acceso libre.
- Buscar encuentra módulos y Progreso muestra el avance por módulo, solo con lecciones publicadas.
- Cada fuente lleva tipo, nivel de evidencia y fecha de consulta. Aviso tras 24 meses sin revisar una lección.
- Probado: datos y copias antiguas, sin internet, 360, 768 y 1280 px, texto al 200 % y 1.360 cambios cuadro a cuadro, sin fallos.
- El dorado se calcula sobre más lecciones, así que baja aunque lo completado se conserve.

## Hecho en la fase 3, pull request B
- Sección Práctica: nivel, temas y cantidad, corrección inmediata, resultado por tema y continuar o descartar.
- Banco de 15 preguntas de "Ciclo menstrual" aprobado el 29 dic 2026 (`verificado`): sale en la app publicada
  al fusionar. Los temas sin banco dicen "En preparación".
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
- Probar Práctica en un celular real.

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
1. Racha que perdona días.
2. Contenido de los tres niveles, por grupos de 2 o 3 lecciones.

Más adelante: modo oscuro.
