# Design

## Context

El servidor (`node:http`, SSE hacia `poll`), la cola, `reply` y la skill ya existen y están validados. Hoy todas las rutas exigen el token y no hay CORS ni WebSocket. El overlay no existe. Ver `proposal.md` (Why) y los riesgos R6 a R8 en `docs/FEATURES.md`.

Restricciones de `openspec/config.yaml`: solo localhost, cero telemetría, sin banners, Shadow DOM, sin tocar el DOM de la app, sin dependencia de React. El loader de menos de 1 KB y la carga bajo demanda son de la fase 1; aquí basta una etiqueta `<script>` que cargue el bundle completo.

## Goals / Non-Goals

**Goals:**
- Cerrar el ciclo navegador, servidor, Claude, respuesta visible, con latencia medida desde la página.
- Que el overlay solo consuma el protocolo ya definido (esquemas de `server`).
- Dejar R6, R7 y R8 con veredicto y evidencia.

**Non-Goals:**
- Loader mínimo, resaltado eficiente, resolver de fuente, atajo propio, `init` y `remove`.
- Persistir la cola entre reinicios.
- Soportar varios picks, adjuntos o capturas.

## Decisions

**D1. Overlay en `project/packages/overlay` con Preact y Shadow DOM, empaquetado con `tsup` en un solo archivo.**
Alternativas: JavaScript sin librería (más código de render a mano) y React (descartado por la restricción del proyecto). Preact pesa unos 4 KB y el estado de la barra (Pick, texto, enviando, respuesta, sin agente) es lo bastante grande para justificarlo.

**D2. El servidor sirve el bundle en `GET /overlay.js`, sin token.**
Así la aplicación solo necesita `<script src="http://localhost:4300/overlay.js">` y la línea no cambia entre sesiones. El bundle no lleva el token embebido: lo pide al conectar (D3).

**D3. Negociación del token en `GET /handshake`, solo para orígenes locales.**
El servidor lee `Origin`; si es `http://localhost:*` o `http://127.0.0.1:*` devuelve `{ token }` y las cabeceras CORS de ese origen; en otro caso, 403. Alternativa: token embebido en el bundle, descartada porque haría el archivo distinto en cada sesión y lo expondría a cualquier página que lo descargue. Limitación aceptada: cualquier página local puede pedir el token; es el modelo de amenaza de una herramienta de desarrollo en localhost y queda anotado en los hallazgos.

**D4. CORS manual y mínimo.**
Se responde `OPTIONS` y se añade `Access-Control-Allow-Origin` con el origen exacto y `Access-Control-Allow-Headers` con el encabezado del token. Alternativa: la librería `cors`, que añade una dependencia para unas pocas líneas con una lista de orígenes fija. Se aplica la regla de código limpio: la lógica vive en un módulo propio, probado aislado.

**D5. WebSocket con `ws`, ruta `/overlay/socket`, token por parámetro de la URL.**
El navegador no permite cabeceras personalizadas en un WebSocket, por eso el token va en la consulta. Mensajes del servidor al overlay: `agent` (`{ connected }`), enviado al abrir y en cada cambio, y `reply` (`{ id, status, message }`). Alternativa: SSE como con `poll`; se descarta porque el roadmap fija `ws` y el canal bidireccional será necesario cuando haya varios picks.

**D6. El envío usa `POST /events` por HTTP, no el WebSocket.**
Reutiliza el endpoint, la validación y las pruebas ya hechas. El WebSocket solo empuja respuestas y estado.

**D7. Reconexión con espera creciente y recuperación por consulta.**
El overlay reintenta con espera de 0,5 s que se duplica hasta 8 s; en cada reconexión pide `/handshake` de nuevo (el token cambia si el servidor reinició) y consulta con `GET /events/{id}` los eventos que seguían en vuelo. Como la cola es solo memoria, tras un reinicio esos eventos ya no existen: el overlay los marca `error` con el motivo "servidor reiniciado". Es el comportamiento que R8 debe medir.

**D8. Marca verde o roja dibujada en el overlay.**
El overlay calcula el rectángulo del elemento (`getBoundingClientRect`) y dibuja un recuadro dentro del Shadow DOM, sin tocar el elemento. Dura 3 s. El resaltado sigue sin optimizar a 60 fps: es de la fase 1.

**D9. Selector básico.**
Se arma con `id` si existe y, si no, con la cadena de etiqueta y `:nth-child` hasta un ancestro con `id` o `body`. Es suficiente para la fase 0; el resolver de fuente real llega en la fase 1.

**D10. Ejemplo y pruebas de navegador.**
`project/examples/basic/` es una página estática con botones, servida con un servidor estático mínimo, y una variante con `Content-Security-Policy` estricta (`script-src` y `connect-src` solo `'self'` y `http://localhost:4300`). Playwright ejecuta el ciclo completo con un oyente simulado (`poll` y `reply` por la CLI) y mide el tiempo desde el clic en enviar hasta que aparece la respuesta.

**D11. Estructura.**
`project/packages/overlay/src/` con carpetas por responsabilidad (`ui/`, `pick/`, `connection/`) y `project/packages/server/src/` con `routes/handshake`, `cors` y `overlaySocket`, un símbolo principal por archivo y sin barrels.

## Risks / Trade-offs

- [El token pedido por cualquier página local (R6)] → Solo se entrega a orígenes `localhost` y `127.0.0.1`; se documenta como límite aceptado de la fase 0.
- [CSP de la app bloquea script o conexión (R7)] → Se prueba con CSP estricta que permite solo el servidor local; si falla, se documenta la directiva mínima que el usuario debe añadir.
- [Reinicio pierde eventos en vuelo (R8)] → El overlay lo detecta y lo muestra como error; se mide y se decide si la cola debe persistirse en una fase posterior.
- [El WebSocket con el token en la URL puede quedar en registros] → El servidor no registra URLs y el token cambia en cada arranque.
- [Latencia real mayor que la medida por el servidor] → Se mide desde el navegador; el resultado va a `docs/PHASE0-FINDINGS.md`.
- [Bundle más grande que el objetivo de la fase 1] → Aceptado; se mide y se anota para el loader de la fase 1.

## Open Questions

- Duración exacta de la marca verde o roja (3 s por defecto): se ajusta al probar en el navegador.
