# Pruebas de Wesser · Intervención

Batería de regresión de la app. No forma parte de la app: `index.html` sigue siendo un único fichero sin dependencias. Las pruebas abren `../index.html` en Chromium, Firefox y WebKit con Playwright y comprueban accesibilidad con axe-core. Todos los datos son ficticios.

## Preparación (una vez)

```
cd tests
npm install
npm run instalar-navegadores
```

Si ya tienes Playwright y axe-core instalados en otra carpeta, puedes saltarte `npm install` indicando su `node_modules`:

```
set PW_NODE_MODULES=C:\ruta\a\node_modules        (Windows, cmd)
$env:PW_NODE_MODULES="C:\ruta\a\node_modules"     (PowerShell)
```

## Ejecutar

```
node ejecutar.js            todas salvo la de publicación (unos 15–20 minutos)
node ejecutar.js --rapido   sin las dos lentas (07 y 09)
node ejecutar.js 03 06      solo las indicadas
node ejecutar.js --todas    también 12_publicacion (necesita red y git)
```

Cada suite termina con `OK n FALLAS m`; el lanzador resume el total y sale con código 1 si algo falla. Lo que generan las pruebas (copias, PDF, capturas) queda en `tests/salida/`, que git ignora.

## Qué cubre cada suite

| Suite | Qué comprueba |
|---|---|
| 01_regresion | Menú, Captador/a, fase, lectura, guardar y recargar, historial, axe y desbordamiento (3 motores, 390 y 320 px) |
| 02_atencion | Tarjeta única de atención, seguimiento desde el Día 46 y una sola columna en Equipo |
| 03_senales | Señales de alarma: marcar, guardar, borrador, cambio de fase, PDF, copias v3/v4 y valores no válidos |
| 04_equipo_movil | Equipo como tarjetas por debajo de 600 px; tabla en tableta y escritorio |
| 05_copia_plantillas | Plantillas propias en la copia: exportar, importar sin duplicar, datos dañados |
| 06_iphone_copia_limites_pdf | Aviso de iPhone, persistencia, recordatorio de copia, datos dañados, límites de nombre y NIP, PDF y antigüedad |
| 07_accesibilidad | axe WCAG 2.2 AA en claro y oscuro, 3 motores, 320/390/1280 px, 6 secciones y 4 pantallas (lenta) |
| 08_datos_seguridad | Todos los campos ida y vuelta, código malicioso en todas las vistas, importación estricta, almacenamiento lleno, dos pestañas |
| 09_teclado_visual_rendimiento | Teclado y foco, 7 anchos en claro y oscuro, movimiento reducido, 300 sesiones y textos visibles (lenta) |
| 10_axe_avisos | axe del aviso de iPhone y del panel de datos dañados |
| 11_motor | 6.000 casos del motor comparados con `referencia/motor.json` y PDF extremo |
| 12_publicacion | La web publicada coincide con `origin/main`; sin conexión la app guarda y el PDF avisa |

## La referencia del motor

`11_motor.js` calcula índice de atención, seguimiento, lectura, matriz de decisión, requisitos de salida y fase para 6.000 casos aleatorios (semilla y día fijos) y compara cada resultado con su huella en `referencia/motor.json`. Si cambia uno solo, la prueba falla y muestra los primeros casos distintos.

Cuando el cambio es intencionado (por ejemplo, la calibración del índice), revisa esas diferencias y regenera la referencia en el mismo commit que el cambio:

```
node 11_motor.js --actualizar
```

La referencia actual se generó con la versión 1.0.2 y coincide con la versión anterior a la auditoría final (commit 5e89978): el motor no cambió en esa revisión.

## Probar otra versión

`PRUEBA_URL` hace que cualquier suite abra otra dirección en lugar de `../index.html`, por ejemplo la publicada:

```
$env:PRUEBA_URL="https://danytf.github.io/intervencion/"; node 01_regresion.js
```

## Conocido

- En WebKit, un clic de ratón no deja el foco en el botón (como Safari); por eso la comprobación de foco tras marcar una señal se hace solo en Chromium y Firefox.
- Pasar axe justo al cambiar de pestaña puede dar un falso fallo de contraste mientras dura la animación de entrada; las suites esperan a que termine.
