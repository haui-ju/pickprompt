# Proposal

## Why

Hoy un pedido caduca a los 60 s aunque Claude siga trabajando, lo enviado sin oyente se ejecuta más tarde sin avisar, y el panel no distingue un servidor apagado de una sesión que no escucha. Implementa F1.1, F1.2, F1.16, F1.21, F1.29 y F1.30 (fase 1, change 5).

## What Changes

- El servidor entrega los pedidos **de uno en uno**; los demás esperan en cola, visibles en el panel y se pueden quitar.
- Sin límite de tiempo. Si la escucha se pierde y no vuelve, o el servidor se apaga, el pedido queda `interrupted` y se puede reintentar.
- **Dejar de esperar** el pedido en curso, para que uno sin respuesta no bloquee la cola. Se añade a F1.30.
- `deliverQueued` en `config.yaml`, desactivado: sin oyente, el envío se rechaza. Un margen de 15 s cubre el re-armado de la escucha.
- El panel distingue "Servidor apagado" (rojo) de "Sin agente" (ámbar).
- `poll` avisa y termina si pierde el servidor, en lugar de quedarse mudo.
- Varias pestañas a la vez, cada una con sus pedidos.

Fuera de alcance: historial (F2.18), aviso de aprobación pendiente (F2.32), preguntas de Claude al usuario (F2.31).

## Capabilities

### New Capabilities
- `request-queue`: cola, interrupción y reintento de pedidos.

### Modified Capabilities
- `agent-channel`: entrega de uno en uno y pérdida del servidor.
- `event-server`: sin caducidad.
- `overlay-roundtrip`: servidor apagado frente a sin agente.
- `preferences`: `deliverQueued`.
- `browser-connection`: varias pestañas.

## Impact

- `common`, `server`, `cli`, `ui`, `skills`, `docs/`. Sin dependencias nuevas.
- `GET /stats` sustituye `timedOut` por `interrupted`.
