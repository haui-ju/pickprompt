# Proposal

## Why

El historial (MVP 2) se consulta desde Claude o con `pickprompt history`. Quien está en la página no puede ver qué pidió antes, releer una respuesta ni reintentar un pedido que falló sin volver a escribirlo. Implementa F3.12 (MVP 3, change 4).

## What Changes

- **Botón Historial** en la barra. Abre un diálogo con la lista de pedidos, más recientes primero, de 20 en 20 con "Cargar más".
- **Filtros:** un desplegable de selección múltiple con una opción por cada plantilla de la carpeta más "Fallidos", y una búsqueda por texto. Una entrada de multi-pick aparece en el filtro de cualquiera de sus tipos.
- **Abrir una entrada** muestra su conversación y respuestas con las mismas vistas de la respuesta del panel (bloques, archivos, adjuntos), sin preguntar de nuevo a Claude.
- **Reejecutar** (solo error, parcial o interrumpido): el servidor crea un evento nuevo con los mismos datos y la marca `rerunOf`. `live.md` ordena a Claude localizar el elemento en el código actual y, si ya no existe o hay varios posibles, responder `error` sin cambiar nada.
- **Bajo demanda:** el diálogo vive en un bundle aparte, `history.js`, que el panel descarga al pulsar el botón por primera vez; los datos llegan del servidor solo al abrirlo.

Fuera de alcance: borrar entradas desde el diálogo, seguir en vivo el resultado de una reejecución (se ve al reabrir el historial) y buscar en el contenido de los adjuntos.

## Capabilities

### New Capabilities
- `history-dialog`: ver, filtrar, abrir y reejecutar pedidos del historial desde la página.

### Modified Capabilities
- `history`: consulta por páginas, lectura de una entrada y reejecución desde el servidor.

## Impact

- `common` (`rerunOf`, código de error), `server` (controlador y consulta del historial, `rerun`, `/history.js`), `ui` (botón en la barra y bundle del diálogo), `skills` (`live.md`), `docs/`. Sin dependencias nuevas.
- El panel está a 53 B de su tope: el botón y la carga del bundle se escriben mínimos y se comparte el cargador con la captura.
