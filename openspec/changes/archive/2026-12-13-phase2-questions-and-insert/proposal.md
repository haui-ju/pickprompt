# Proposal

## Why

Hoy, si a un pedido le falta un dato que no está en el código, Claude solo puede fallar con `error` o inventarlo. Y el tipo Insertar no deja decir dónde va lo nuevo: Claude lo adivina. Implementa F2.31, F2.30 y el bloque de pregunta de F2.27 (MVP 2, change 2).

## What Changes

- Nuevo estado de respuesta `question`: Claude pregunta en lugar de inventar. La pregunta se escribe en un bloque `question` (una o dos frases y de 2 a 4 opciones `- opción | qué hará`, la primera recomendada).
- El panel pinta la pregunta con sus opciones, marca la recomendada y siempre ofrece el campo libre. Elegir una opción o escribir envía la respuesta como continuación del pedido (`replyTo`).
- La ventana de respuesta se abre también con `question`.
- Con el tipo Insertar, la caja muestra cinco botones de posición (Arriba, Abajo, Izquierda, Derecha, Centro), opcionales, y la página marca dónde irá. Pulsar el elegido lo quita.
- El evento lleva `position` cuando se eligió; el texto por defecto de `insert.md` lo usa y, si no está claro, pregunta.
- `common.md` por defecto manda preguntar (no `error`) cuando falta un dato.
- La skill documenta `question` y `position`.

Fuera de alcance: historial (change 3), `model` y hooks (change 4), posiciones por pick en multi-pick (MVP 3, F3.2).

## Capabilities

### New Capabilities
- `question-flow`: Claude pregunta lo que falta y el usuario contesta desde el panel.
- `insert-position`: elegir dónde se inserta.

### Modified Capabilities
- `templates`: reglas por defecto de `common.md` e `insert.md`, y `position` en el evento.
- `answer-view`: bloque de pregunta.

## Impact

- `common` (estado, bloque y posiciones), `server` (parseo del bloque, evento), `cli` (`reply` y `poll`), `ui` (bloque, selector y marca), `skills`, `docs/`. Sin dependencias nuevas.
- El panel pesa 22,4 KB gzip frente a un máximo de 25 KB; se mide al cerrar.
