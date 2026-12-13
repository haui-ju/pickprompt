# Proposal

## Why

Hoy todo lo que se escribe en el panel se trata igual, Claude no edita código y sus respuestas son texto seguido en una esquina. El usuario necesita dos cosas: pedir un cambio y que se haga, o preguntar sobre lo que ve y leer una respuesta ordenada. Implementa F2.2, F2.25, F2.26 y F2.27 (change 3b); F2.2, F2.25, F2.26 y F2.27 se adelantan al MVP 1.

## What Changes

- Selector **Normal / Preguntar** junto al campo. En Normal, Claude edita el código; en Preguntar, responde sin modificar nada.
- La respuesta a una pregunta se muestra en una ventana junto al elemento, con conclusión, secciones, tablas, código, endpoint, archivos y aviso.
- En esa ventana se puede seguir preguntando.
- Cada archivo de la respuesta se abre en el editor, en su línea.
- El límite de peso del panel sube de 15 a 20 KB gzip.

Fuera de alcance: bloque de pregunta de Claude al usuario y su estado `question` (F2.31); plantillas y tipos propios (F2.22–F2.24); historial (F2.18); aviso de aprobación pendiente (F2.32); deshacer.

## Capabilities

### New Capabilities
- `request-mode`: elegir si un pedido cambia el código o solo pregunta.
- `answer-view`: mostrar una respuesta con formato, repreguntar y abrir sus archivos.

### Modified Capabilities
- `overlay-roundtrip`: presupuesto de peso.

## Impact

- `common`, `server`, `cli`, `ui`, `skills`, `docs/`.
- Dos dependencias nuevas en el servidor: `marked` y `launch-editor` (ambas MIT); el panel no gana dependencias.
- En modo Normal, Claude edita archivos: fuera del modo automático, el editor pedirá aprobación.
