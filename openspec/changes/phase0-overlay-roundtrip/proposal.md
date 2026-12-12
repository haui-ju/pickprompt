# Proposal

## Why

El canal servidor a Claude ya está validado (change 1). Falta cerrar el ciclo con el navegador: que un clic sobre un elemento y un texto enviado desde la página lleguen a la sesión de Claude y que su respuesta vuelva a la página y se vea sobre el elemento. Es el último tramo de riesgo de la fase 0 (R6, R7 y R8) y es donde se mide la latencia real que el servidor no puede ver. Ver `docs/ROADMAP.md`, fase 0, change 2.

## What Changes

- Overlay mínimo en Shadow DOM, con Preact: botón que activa Pick básico (etiqueta y selector del elemento), caja de texto y botón enviar (F0.3).
- Respuesta en vivo: el overlay recibe el resultado del evento, muestra el mensaje y marca el elemento en verde o rojo unos segundos (F0.6).
- Aviso "sin agente conectado" en el overlay cuando el servidor no tiene oyente (F0.10, parte del overlay).
- Conexión del navegador con el servidor: negociación del token solo para orígenes `localhost`, CORS acotado y WebSocket para empujar al overlay las respuestas y el estado del agente (R6).
- El servidor entrega el bundle del overlay y deja de exigir el token en la ruta de negociación; el resto de rutas siguen exigiéndolo.
- Reconexión automática del overlay cuando el WebSocket cae o el servidor reinicia (R8).
- Proyecto de ejemplo en `project/examples/basic/` con una página y su variante con CSP estricta, para verificar que la política no bloquea el script ni la conexión (R7).
- Medición de la latencia de ida y vuelta desde el navegador y anotación en `docs/PHASE0-FINDINGS.md` (veredicto de R6 a R8).

Fuera de alcance: loader de menos de 1 KB y carga bajo demanda, resaltado eficiente, resolver de fuente, atajo de teclado propio, `init` y `remove`, instalación por prompt, edición real de código (fase 1 en adelante y change 3 de la fase 0).

## Capabilities

### New Capabilities
- `overlay-roundtrip`: overlay del navegador con Pick básico, envío del prompt, muestra de la respuesta con marca verde o roja y aviso de agente ausente.
- `browser-connection`: negociación del token para orígenes locales, CORS acotado, WebSocket servidor a overlay y reconexión del overlay.

### Modified Capabilities
- `event-server`: el acceso por token admite la negociación desde orígenes `localhost`, el servidor publica el estado del agente y las respuestas por WebSocket, y entrega el bundle del overlay.

## Impact

- Código nuevo en `project/packages/overlay` y `project/examples/basic`; cambios en `project/packages/server` (WebSocket, CORS, negociación, entrega del bundle).
- Dependencias nuevas: `ws`, `preact`, y `playwright` para la verificación en navegador.
- Riesgos que despeja: R6, R7 y R8 de `docs/FEATURES.md`; mide la latencia de ida y vuelta real.
