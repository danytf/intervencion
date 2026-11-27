# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Responsables de equipo y de zona de Wesser (RE/RP) que acompañan en campo a captadores/as nuevos o con dificultades. La usan sobre todo en el móvil (iPhone), durante o justo después de una sesión de acompañamiento, para registrar lo observado, evaluar y decidir la siguiente intervención.

## Product Purpose

Herramienta de intervención: datos del captador/a y de la sesión, evaluación (mentalidad, técnica, hábitos), lectura de la herramienta, acompañamiento por fases de integración, decisión del responsable y seguimiento del equipo. Sirve para que el acompañamiento se base en evidencia y patrones, y no solo en el número de socios. Funciona bien cuando el responsable sale de cada sesión con una lectura clara, unas prioridades concretas y un historial fiable.

## Positioning

Orienta sin predecir: un índice de atención, no una probabilidad de baja; las lecturas R0–R14 siguen el ciclo Evidencia → Lectura → Intervención → Revisión e indican si los datos son suficientes, parciales o insuficientes. La decisión, incluida una posible salida, es siempre del responsable, contrastada con el RP/RE.

## Operating Context

- En la calle o en el punto de captación, con el móvil y a veces con prisa; también en el ordenador.
- Seis secciones, en el orden del flujo de una sesión: Captador/a → Evaluación → Lectura → Acompañamiento → Decisión → Equipo (Resumen · Historial · Evolución). «Siguiente» recorre ese orden. Recursos (biblioteca y plantillas) va en una pantalla aparte.
- Cada sesión se guarda por separado. Las sesiones con el mismo NIP forman un historial; sin NIP se agrupan por nombre.
- Salidas: PDF de la sesión (con aviso de BORRADOR si hay cambios sin guardar) y exportación/importación JSON como copia de seguridad, con versión de esquema y validación estricta al importar.

## Capabilities and Constraints

- La app es un único `index.html`, sin servidor y sin ficheros aparte. Publicada en GitHub Pages (repo danytf/intervencion, rama main).
- Instalación en el móvil: el manifiesto se genera dentro del propio fichero y existe el aviso «Instalar Wesser» (Android/Chrome). En iPhone, Safari puede borrar los datos tras 7 días sin abrir la web y la app instalada guarda sus datos aparte de Safari: en Safari sin instalar se avisa de instalarla antes de empezar, la ayuda explica cómo pasar los datos (exportar en Safari, importar en la app) y tras guardar se pide almacenamiento persistente. El piloto debe hacerse con la app instalada desde el primer día. No hay service worker (el antiguo intento de registrarlo desde un Blob, que ningún navegador aceptaba, se retiró). Queda descartado ampliarlo: ni modo sin conexión real ni service worker o manifiesto en ficheros aparte.
- Publicación: `noindex` y una política de seguridad de contenido (meta CSP) sin conexiones salientes (`connect-src 'none'`); lo único externo es el script de jsPDF 4.2.1 desde cdnjs (`script-src` limitado a la ruta exacta del fichero) (la 2.5.1 tenía avisos de seguridad publicados; la app solo usa `text`, `rect` y el logo fijo), con integridad fijada (SRI sha512). Si se cambia de versión de jsPDF hay que actualizar el hash. El repositorio es público: no hay datos personales, pero sí la metodología interna (plantillas, biblioteca, criterios).
- Los datos viven solo en el `localStorage` de ese navegador. Un fallo de lectura o datos dañados (incluido un contenido `null`) nunca se toman por «no hay datos» ni se sobrescriben.
- Si hay sesiones con más de 14 días sin copia de seguridad, se recuerda al abrir la app (como mucho, una vez al día).
- Si los datos guardados están dañados, desde Copia de seguridad se pueden descargar tal cual y, tras confirmarlo dos veces, empezar de cero.
- Mientras se edita, un borrador se guarda en `localStorage` y se ofrece recuperarlo al volver (en iPhone sustituye al aviso al cerrar la página). Si no se puede escribir, se avisa.
- Textos libres: máximo 10.000 caracteres por campo, el mismo límite al escribir, al guardar y al importar; nunca se recortan en silencio.
- Varias pestañas abiertas: al guardar se fusionan los cambios en tres vías.
- Los bloques de contenido (PLANTILLAS, BIBLIOTECA, GUIA_FASES, MATRIZ_REGLAS…) son datos de producto; se adaptan al mostrarlos, no se reescriben.
- Un solo indicador de atención: el índice (0–100) y, desde el Día 46, el seguimiento que conviene (normal, reforzado o prioritario) en la misma tarjeta y en una sola columna de Equipo.
- Las señales de alarma observadas se marcan en Acompañamiento y se guardan con la sesión (esquema 4); salen en el PDF y no suman al índice.
- La copia de seguridad incluye las plantillas propias; al importar se añaden a las del dispositivo sin sustituirlas.
- Pendientes ya identificados, sin decidir: calibrar los pesos y umbrales del índice de atención con casos reales (incluido alinear la bajada entre sesiones: el índice la cuenta desde 0,5 y 1 puntos y el seguimiento desde 0,8, así que pueden coincidir «Atención moderada» y «Seguimiento prioritario»; los niveles están en `nivelRiesgo`: 15/40/70); cifras de referencia de la guía (socios por semana, paradas) pendientes de fuente interna; traslado al servidor de la empresa.

## Documentación y pruebas

- `docs/METODOLOGIA.md`: reglas de lectura R0–R14 y su precedencia, pesos y umbrales del índice, seguimiento, señales y matriz de decisión, y lo pendiente de calibrar.
- `tests/`: batería de regresión (Playwright y axe-core en Chromium, Firefox y WebKit) con referencia fija del motor; ver `tests/README.md`.

## Estado

Versión 1.0.2 (27-11-2026): funcionalmente cerrada tras la auditoría final de sencillez, las correcciones de la auditoría externa (datos en iPhone, datos dañados, límites de nombre y NIP, PDF) y una auditoría de 12 capas (integridad, seguridad, privacidad, datos, almacenamiento, motor, PDF, teclado, adaptación visual, rendimiento, textos y publicación). Al pasar al servidor de la empresa: enviar la CSP como cabecera HTTP con `frame-ancestors 'none'`. Solo se cambia por una incidencia real en uso, por lo que salga del piloto con 1–3 responsables o por la calibración del índice.

## Brand Commitments

- Nombre: «Wesser · Intervención».
- Tono: profesional, ético y no punitivo. Se habla de acompañar, no de juzgar.
- El aspecto visual sigue la guía `proyectos ia/GUIA_DISENO_WESSER.md` y sus apps de referencia (gestor emocional, rebatidapp, bibliowesser). Si la guía y una app chocan, manda la app.

## Evidence on Hand

No hay testimonios, métricas de uso ni casos reales documentados; no se deben inventar. La prueba con 1–3 responsables en iPhone está pendiente.

## Product Principles

1. Evidencia antes que número: la lectura se basa en patrones observados.
2. La persona decide: la app orienta y nunca predice ni decide una salida.
3. Ningún dato se pierde en silencio: cualquier fallo se avisa y no se confirma nada que no haya quedado guardado.
4. Los datos personales (nombre, NIP, valoraciones) no salen del dispositivo salvo por exportación explícita.
5. Hecha para el campo: rápida y legible en el móvil y con prisa.

## Accessibility & Inclusion

WCAG 2.2 AA: contraste, teclado, lectores de pantalla y uso táctil en móvil.
