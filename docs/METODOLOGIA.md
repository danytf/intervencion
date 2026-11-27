# Metodología del motor · Wesser · Intervención

Cómo calcula la app la lectura, las prioridades, el índice de atención, el seguimiento y la matriz de decisión. Está escrito a partir del código de la versión 1.0.2 (`index.html`) y sirve para revisar y calibrar los criterios con casos reales. Si cambia el código, este documento se actualiza en el mismo commit.

Todo el motor son **reglas deterministas**: los mismos datos dan siempre el mismo resultado y cada conclusión enseña la evidencia en la que se basa. No hay inteligencia artificial ni probabilidades.

## 1. Principios

1. **Orienta, no predice.** El índice de atención no es una probabilidad de baja y la lectura no es un diagnóstico: son hipótesis de trabajo.
2. **La decisión es del responsable**, contrastada con el RP/RE. La app nunca decide una salida.
3. **No observado no es una nota baja.** Una variable sin estrellas no cuenta en medias, reglas ni índice.
4. **Sin evidencia suficiente no se afirma nada.** Cada regla exige un mínimo de datos y, si no se alcanza, la lectura lo dice.
5. **Una evidencia no se cuenta dos veces.** El índice agrega por dimensiones y cada dimensión aporta solo su señal más fuerte.

## 2. Qué se evalúa

**Escala 1–5** para todas las variables (0 = no observado):

| Nota | Ancla |
|---|---|
| 1 | Lo intenta y no le sale, o con errores graves casi siempre |
| 2 | A veces, con errores frecuentes |
| 3 | En la mayoría de los intentos, con errores menores |
| 4 | Con soltura casi siempre |
| 5 | Con soltura y adaptándose a cada situación o persona |

**Técnica (4):** `t_0` Parada · `t_1` Speech · `t_2` Rebatidas · `t_3` Cierre.

**Hábitos (11):** `h_0` Puntualidad · `h_1` Rendimiento en ausencia del RE/RP · `h_2` Gestión de conflictos · `h_3` Manejo de la negatividad / creencias aprendidas · `h_4` Conocimiento de los criterios Wesser · `h_5` Dinámicas de captación pro equipo · `h_6` Aplica el feedback acordado · `h_7` Cuidado del aspecto personal · `h_8` Praxis durante la captación · `h_9` Aprovechamiento de la jornada · `h_10` Estabilidad semanal del rendimiento.

**Mentalidad:** hasta 5 creencias limitantes en texto libre (`c1`–`c5`). No suman al índice; pesan en la lectura R3.

`h_6` tuvo antes otro significado («Disposición para recibir/aplicar feedback/formación»). Las sesiones antiguas con ese significado se detectan y esa puntuación no se usa en las reglas.

## 3. Fases

La fase se calcula con la fecha de comienzo y la de la sesión. **El día de comienzo es el día 0**; «Día N» son los días transcurridos, con un mínimo de 1 (comienzo y día siguiente salen «Día 1»).

| Fase | Días |
|---|---|
| F1 | 1–5 |
| F2 | 6–12 |
| F3 | 13–25 |
| F4 | 26–45 |
| F5 | 46–90 |
| F6 | 91 o más |

Una sesión guardada conserva la fase con la que se guardó, salvo que se cambien sus fechas.

## 4. Medias, suficiencia y evolución

- **Media de un grupo:** solo con las variables evaluadas; si no hay ninguna, no hay media (nunca 0).
- **Media global = media de las medias de técnica y de hábitos.** Así los 11 hábitos no pesan casi el triple que las 4 variables de técnica. Es la misma media en la lectura, las prioridades, el índice y el seguimiento.
- **Suficiencia de datos de una sesión:** *suficientes* con al menos 2 de técnica, 3 de hábitos y 8 en total; *parciales* con 4 o más; *insuficientes* por debajo.
- **Evolución entre dos sesiones:** media de las diferencias en las variables evaluadas en ambas. Con menos de 3 variables comparables no hay comparación.

## 5. Lectura de la herramienta (R0–R14)

Se aplican **en este orden y gana la primera que se cumple**. Cada lectura trae evidencia, lectura (hipótesis), intervención y qué revisar la próxima vez, y su nivel de evidencia: suficiente, parcial (con el motivo) o insuficiente.

| Regla | Se cumple si… | Lectura |
|---|---|---|
| R1 | Fase F1 o F2 | Fase inicial: las notas son un punto de partida; foco en parada y speech |
| R1b | Más de 14 días entre la sesión anterior y esta, en F3–F5 | Seguimiento discontinuo |
| R2 | Aplica el feedback acordado ≤ 2 | Feedback con valoración baja |
| R3 | 2 o más creencias registradas y manejo de la negatividad ≤ 2 | Creencias y manejo de la negatividad |
| R4 | Técnica ≥ 3,5 y hábitos < 2,5 (mín. 2 de técnica y 3 de hábitos) | Técnica alta / hábitos bajos |
| R5 | Hábitos ≥ 3,5 y técnica < 2,5 (mismos mínimos) | Hábitos altos / técnica baja |
| R6 | Cierre ≤ 2 y media del resto de la técnica (sin el cierre, mín. 2 variables) ≥ 2,8 | Cierre por debajo del resto |
| R7 | Speech ≤ 2 y parada ≥ 3 | Speech por debajo de la parada |
| R8 | Rendimiento sin RE/RP ≤ 2 y técnica ≥ 2,5 | Rendimiento sin acompañamiento bajo |
| R9 | Estabilidad semanal ≤ 2, técnica ≥ 2,5 y aplica el feedback ≥ 2,5 | Estabilidad semanal baja |
| R10 | Caída de más de 0,5 respecto a la sesión anterior | Caída (una sola comparación: evidencia parcial) |
| R11 | F4 o posterior, media global < 2,5 y al menos 4 variables | Puntuaciones bajas para la fase |
| R12 | Técnica ≥ 4 y hábitos ≥ 4 (mín. 2 y 3) | Puntuaciones altas |
| R13 | Evolución ≥ 0, al menos 4 variables y media global ≥ 2,5 | Mejora o puntuaciones estables |
| R0 | Ninguna de las anteriores y falta la fase o hay menos de 4 variables | Datos insuficientes: qué falta |
| R14 | Ninguna de las anteriores | Sin patrón destacado: foco en la variable más baja |

Notas:
- R7, R8 y R9 exigen su variable de control (parada, técnica o feedback) para no atribuir el problema a otra causa.
- Si gana otra regla pero hay una mejora o caída de 0,5 o más respecto a la sesión anterior, se muestra aparte como contexto, sin cambiar la lectura.
- Al guardar, la lectura se congela en la sesión (`lecturaSugerida`) para que el historial no cambie si cambian las reglas.

## 6. «Qué haría ahora» (prioridades)

- Hasta **3 prioridades**. La primera es la intervención de la lectura; las demás salen de otras evidencias, **una por grupo**: seguimiento, fase, feedback, creencias, evolución, cierre, técnica, hábitos, etc.
- Orden: urgencia **alta › media › normal**. A igual urgencia, primero lo específico de la persona y después el contexto de fase.
- **Contactar hoy**: solo con índice «prioritario» y más de 14 días sin sesión.
- Con R0 (datos insuficientes) no se proponen intervenciones sobre notas sueltas: primero completar los datos, y las notas de 2 o menos aparecen como «señales a explorar».

## 7. Índice de atención (0–100)

Suma de señales por **dimensiones**. Cada dimensión aporta solo su factor más fuerte, salvo *proceso*, que suma con tope.

| Dimensión | Factor | Puntos |
|---|---|---|
| Seguimiento | Más de 7 / 14 / 30 días sin sesión | F1–F3: 12 / 25 / 30 · F4 en adelante o sin fase: 10 / 20 / 25 |
| Rendimiento | Media global < 3 / < 2,5 / < 2 (mín. 4 variables) | 10 / 20 / 30 |
| | Técnica < 2,5 / < 2 (mín. 2) | 8 / 18 |
| | Hábitos < 2,5 / < 2 (mín. 3) | 6 / 12 |
| | Referencia de fase, F3–F4: media global < 3,5 / < 3 | 8 / 15 |
| | Referencia de fase, F5–F6: media global < 4 / < 3,5 | 8 / 15 |
| | Tramo crítico de la fase: F3 < 3,5 · F4 < 3 · F5 < 3,5 | 20 · 15 · 10 |
| Evolución | Bajada > 0,5 / caída > 1 respecto a la sesión anterior | 10 / 20 |
| Proceso (suman; las de técnica, con al menos 2 de técnica evaluadas) | Parada ≤ 2 / ≤ 1 | 10 / 20 |
| | Cierre ≤ 2 / ≤ 1 | 10 / 18 |
| | Speech ≤ 2 / ≤ 1, con parada ≥ 3 | 6 / 12 |
| | Rebatidas ≤ 2 / ≤ 1, con parada y speech ≥ 3 | 5 / 10 |
| | Aplica el feedback ≤ 2 · Negatividad ≤ 2 · Sin RE/RP ≤ 2 · Estabilidad ≤ 2 | 12 · 10 · 8 · 8 |

Las referencias de fase solo se aplican con fase conocida, a partir de F3 y con al menos 4 variables; de las que se cumplan, cuenta la de más puntos y dentro de la dimensión de rendimiento.

Reglas de agregación:
- **Proceso** tiene tope de 25, que baja a 15 si rendimiento ya puntúa o en F1–F2.
- En **F1–F2** no se valoran las medias: son el punto de partida.
- **Mejora sostenida**: con 2 o más comparaciones seguidas al alza al final del historial, se descuentan hasta 15 puntos de rendimiento, evolución y proceso. Nunca se descuenta de seguimiento.
- Las **creencias** y el **estado** marcado por el responsable no suman. Con estado «Baja» no se calcula el índice.
- Al consultar una sesión antigua del historial no se cuentan los días hasta hoy.

**Niveles** (función `nivelRiesgo`, el único sitio donde están los umbrales):

| Nivel | Puntos |
|---|---|
| Baja | 0–15 |
| Moderada | 16–40 |
| Alta | 41–70 |
| Prioritaria | 71–100 |

Consecuencias de la escala: sin días sin sesión, el máximo posible es 65 (30 + 20 + 15), así que «prioritaria» exige además más de 7 días sin sesión. Más de 14 días sin sesión llevan el índice, como mínimo, a «moderada».

## 8. Seguimiento (desde el Día 46)

Va dentro de la tarjeta de atención. Solo en **F5–F6**, con **al menos 2 sesiones** y **3 variables comparables**, y nunca con estado «Baja».

| Señal | Tipo |
|---|---|
| Caída de más de 0,8 | Crítica |
| Bajada de 0,3 a 0,8 | Atención |
| Media global < 2,5 sin mejora | Crítica |
| Media global < 3 | Atención |
| Más de 7 o de 14 días sin sesión | Atención (temporal) |

- **Prioritario**: alguna señal crítica, o más de 14 días sin sesión junto con otra señal de atención no temporal.
- **Reforzado**: cualquier otra señal.
- **Normal**: ninguna.
- Una bajada de menos de 0,3 se considera variación normal entre sesiones.

## 9. Señales de alarma

- Cada fase tiene 8 conductas observables. El responsable marca las que ha visto; se guardan con la sesión (`senales`, por su texto) y salen en el PDF.
- **No suman al índice.**
- Resumen según cuántas se marquen: 1–2, mantener el seguimiento en la próxima sesión; 3–4, acompañamiento prioritario esta semana sin dejar pasar más de 48 h; 5 o más, hablar con el captador/a hoy o mañana.

## 10. Matriz de decisión

Cuatro criterios Sí / No que marca el responsable: **Esfuerzo**, **Aprendizaje**, **Proceso** y **Resultado** (el último, no el primero). Con algún criterio sin marcar, la decisión queda **pendiente**.

| Código | Decisión |
|---|---|
| E1 A1 P1 R1 | Potenciar |
| E1 A1 P1 R0 | Mantener el acompañamiento: el resultado aún no aparece |
| E1 A1 P0 R1 | Estructurar el proceso |
| E1 A1 P0 R0 | Entrenar el proceso |
| E1 A0 P1 R1 | Consolidar y proponer retos |
| E1 A0 P1 R0 | Intervenir: revisar la técnica |
| E1 A0 P0 R1 | Observar el método de trabajo |
| E1 A0 P0 R0 | Intervenir: acompañamiento técnico |
| E0 A1 P1 R1 | Hablar del volumen |
| E0 A1 P1 R0 | Hablar de qué frena el cierre |
| E0 A1 P0 R1 | Observar el método de trabajo |
| E0 A1 P0 R0 | Hablar de compromiso y expectativas |
| E0 A0 P1 R1 | Hablar de motivación |
| E0 A0 P1 R0 | Hablar de actitud y compromiso |
| E0 A0 P0 R1 | Observar antes de concluir |
| E0 A0 P0 R0 | Valorar una salida: revisar antes el checklist |

**Salvaguardas de «Valorar una salida».** Si falta algo de lo siguiente, la app muestra «Sin base para valorar una salida» y no abre el checklist:
- fase F3 o posterior (Día 13 en adelante);
- al menos 2 sesiones registradas;
- datos suficientes en esta sesión (al menos 8 variables, de técnica y de hábitos).

Cumplidas, aparece el **checklist de 10 puntos** (acompañamiento de calidad, feedback accionable, micro victoria, revisión técnica, expectativas de fase, señales abordadas en 48 h, esfuerzo observado en campo, causa técnica/emocional/motivacional, evaluación por patrón y reporte al RP/RE). Un punto sin marcar sale en el PDF como «Sin revisar», no como «No».

**«Sugerir desde la evaluación»** propone solo los criterios con datos suficientes y nunca cambia uno ya marcado:
- Esfuerzo: media de Aprovechamiento de la jornada y Praxis, si están las 2.
- Aprendizaje: Aplica el feedback acordado.
- Proceso: técnica, con al menos 2 variables.

En todos los casos, «Sí» si la media es de 2,5 o más. **Resultado nunca se sugiere**: la app no registra altas.

## 11. Pendiente de calibrar con casos reales

Estos criterios son internos y deben contrastarse con casos del piloto, etiquetados por los responsables, antes de darlos por buenos:

1. **Una misma bajada con umbrales distintos.** El índice la cuenta desde 0,5 («bajada») y desde 1 («caída»); el seguimiento, desde 0,3 y 0,8. Por eso pueden coincidir «Atención moderada» y «Seguimiento prioritario».
2. **Pesos de cada factor y umbrales de nivel** (15 / 40 / 70).
3. **Precedencia de R2 sobre R11.** Con feedback bajo y media baja en F4 o posterior, gana R2. Es una decisión consciente (primero, cómo recibe las correcciones), pero conviene validarla.
4. **Referencias de fase** (3, 3,5 y 4 según la fase).
5. **Cifras de la guía de fases** (socios por semana, paradas): pendientes de fuente interna. No se tocan sin ella.

## 12. Cómo cambiar el motor sin romperlo

1. Cambia la regla, el peso o el umbral en `index.html` y actualiza este documento.
2. Ejecuta `node tests/11_motor.js`: indica cuántos de los 6.000 casos de referencia cambian y muestra ejemplos.
3. Si los cambios son los esperados, regenera la referencia con `node tests/11_motor.js --actualizar` y súbela en el mismo commit.
4. Pasa la batería completa (`node tests/ejecutar.js`) antes de publicar.
