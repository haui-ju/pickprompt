# Fase 0 — registro de hallazgos

Cada change de la fase 0 anota aquí lo que midió. El último (`phase0-install-and-findings`) lo consolida.

## Resumen de la fase 0

| # | Riesgo | Veredicto | Evidencia |
| --- | --- | --- | --- |
| R1 | Entrega por `Monitor` | Resuelto | 24 de 24 eventos entregados en orden |
| R2 | Re-armado del poll | Resuelto | Los eventos acumulados sin oyente llegan al reconectar |
| R3 | Fiabilidad de la respuesta | Resuelto | Una sesión nueva respondió 20 de 20 |
| R4 | Varias sesiones o ninguna | Resuelto | Rechazo del segundo oyente y `--takeover` |
| R5 | Permisos | Reabierto | Fuera del modo automático `reply` pide aprobación; ver la corrección al final |
| R6 | Seguridad y navegador | Resuelto, con límite aceptado | Token solo para orígenes locales |
| R7 | CSP de la app | Resuelto | Ciclo completo con CSP estricta |
| R8 | Reconexión | Resuelto | Recuperación en 1,3 s tras reiniciar el servidor |
| R9 | Instalación por prompt | Resuelto, con límites | Con una frase instaló skill y paquete en la app de prueba, pidió confirmación y el ciclo posterior funcionó |

**Decisión:** se continúa con el MVP 1.

**Latencia:** 6,6 s de mediana de ida y vuelta con 20 eventos y 6,9 s con un envío desde el navegador; el canal sin el modelo tarda unos 49 ms.

**Límites aceptados:**

- Cualquier página servida desde `localhost` puede pedir el token.
- La cola vive en memoria: al reiniciar el servidor se pierde lo pendiente.
- Puerto fijo 4300.
- Solo Next con App Router y pnpm. No se probó en Rupert ni en un segundo proyecto.
- Claude responde, pero no edita código desde la página.
- Las pruebas de navegador solo existen en local.

## Change 1 — `phase0-claude-channel` (2026-12-11)

### Cómo se probó

- Servidor real (`pickprompt serve`) en `project/`, puerto 4300.
- `Monitor` con `pnpm -C project exec pickprompt poll` en la sesión de Claude Code que implementó el change.
- Eventos enviados con `curl` (sin navegador). Cada evento se respondió con `pickprompt reply`.
- Pruebas automáticas: 25 en `server` y 12 en `cli` (todas en verde).

### Resultados

| Prueba | Resultado |
| --- | --- |
| 20 eventos seguidos | 20 entregados, 20 respondidos, 0 perdidos, en orden. `Monitor` los agrupó en 2 notificaciones (12 y 8) |
| Evento con `poll` caído | 3 eventos creados sin oyente quedaron `pending`, y al re-armar llegaron los 3 en orden |
| Muerte del proceso `poll` | `Monitor` lo notificó como fallo (`exit 1`), lo que permite a la skill re-armarlo |
| Segundo `poll` sin `--takeover` | Imprimió `agent_already_listening` y terminó con código 1 |
| `poll --takeover` | Recibió los eventos nuevos; el oyente anterior recibió `agent_already_listening` y terminó |
| Total tras todas las pruebas | 24 eventos, 24 respondidos, 0 pendientes, 0 con timeout |

### Latencias (servidor)

| Medida | Mediana | Máximo | Nota |
| --- | --- | --- | --- |
| Creación a entrega (`poll` imprime y confirma) | 4 ms | 16 ms en la tanda de 20; 3,3 s en los eventos creados mientras no había oyente | El máximo del segundo caso es el tiempo que el evento esperó sin oyente, no latencia del canal |
| Entrega a respuesta | ~16 s | ~25 s | Es el tiempo de turno de Claude al procesar y responder (aquí en lotes de 20 en un solo comando), no del canal |
| Ida y vuelta | ~16 s | ~25 s | Dominado por el tiempo de Claude |

Límite de la medición: el servidor mide hasta que `poll` imprime el evento. No mide cuánto tarda `Monitor` en mostrárselo a Claude; en la prueba, las notificaciones llegaron en cuanto terminó la herramienta en curso. Esa latencia (entrega a `Monitor` y vista por Claude) queda por medir en el change 2 con el ciclo real del navegador.

### Veredicto por riesgo

| # | Riesgo | Veredicto | Evidencia |
| --- | --- | --- | --- |
| R1 | Entrega por `Monitor` | Resuelto | 24 de 24 eventos entregados, en orden, sin pérdidas ni duplicados; entrega de 4 ms hasta `poll` |
| R2 | Re-armado del poll | Resuelto | Eventos acumulados sin oyente se entregan en orden al reconectar; `Monitor` avisa cuando `poll` muere |
| R3 | Fiabilidad de la respuesta | Resuelto | Sesión nueva que solo recibió el contenido de `SKILL.md` vía `/pickprompt`: armó el `Monitor` y respondió 20 de 20 eventos con `reply done`, sin instrucciones adicionales. Además, el `timeout` de 60 s convierte el silencio en `error` |
| R4 | Varias sesiones o ninguna | Resuelto | Rechazo con `agent_already_listening` y reemplazo con `--takeover`, ambos probados en vivo y en pruebas automáticas |
| R5 | Permisos sin confirmaciones | Resuelto | Con la skill activa (`allowed-tools` solo para `poll` y `reply`), 0 solicitudes de permiso en los 20 eventos, incluidos `reply` encadenados con `&&` |

### Hallazgos para tener en cuenta

- Si el proceso `poll` muere, `Monitor` lo reporta como script fallido; sin re-armado la sesión queda sorda, por eso la skill obliga a re-armarlo.
- Un oyente reemplazado con `--takeover` termina con error en vez de quedarse mudo, lo que evita sesiones zombi.
- La cola está solo en memoria: al reiniciar el servidor se pierde lo pendiente (aceptado en esta fase; a revisar con R8 en el change 2).

### Validación final con sesión nueva (2026-12-11)

- Sesión abierta en la raíz del repo, `/pickprompt` y 20 eventos con `curl` (uno cada 2 s).
- `stats`: 20 enviados, 20 entregados, 20 respondidos, 0 perdidos, 0 `timedOut`.
- Entrega servidor a `poll`: 4 ms de mediana, 15 ms máximo. Ida y vuelta: 6,6 s de mediana, 8,1 s máximo (incluye el tiempo del modelo).
- Cero solicitudes de permiso (R5).
- Hallazgo: la skill ejecutaba `pnpm exec pickprompt`, que falla desde la raíz (`ERR_PNPM_RECURSIVE_EXEC_NO_PACKAGE`) porque el paquete está en `project/`. Corregido a `pnpm -C project exec pickprompt` en la skill y en `allowed-tools`. La sesión debe abrirse en la raíz del repo.

### Decisión

R1 a R5 resueltos. El canal funciona: se continúa con el change 2 (`phase0-overlay-roundtrip`), sin plan B.

## Change 2 — `phase0-overlay-roundtrip` (2026-12-11)

### Cómo se probó

- Pruebas automáticas: 46 en `server`, 27 en `overlay` y 12 en `cli`, todas en verde.
- Playwright (Chromium) contra `project/examples/basic/` con el servidor real y un agente simulado por SSE: ciclo completo, CSP estricta, aviso de agente ausente y reinicio del servidor (4 pruebas en verde).
- Página con CSP estricta en `/strict`: `default-src 'none'; script-src 'self' <servidor>; connect-src <servidor> ws://<servidor>; style-src 'self'`.

### Veredictos

| # | Riesgo | Veredicto | Evidencia |
| --- | --- | --- | --- |
| R6 | Seguridad y navegador | Resuelto, con límite aceptado | `/handshake` entrega el token solo a `localhost` y `127.0.0.1` (403 a otros orígenes y sin `Origin`); CORS con el origen exacto y sin comodín; el resto de rutas y el WebSocket exigen token (401); el bundle no contiene el token. Límite: cualquier página servida desde `localhost` puede pedir el token |
| R7 | CSP de la app | Resuelto | El ciclo completo pasa con la CSP estricta de arriba, sin errores en consola y sin `unsafe-inline` ni `unsafe-eval`. Requiere que la app permita el origen del servidor en `script-src` y `connect-src` (HTTP y WebSocket). Los estilos del overlay se aplican con hojas de estilo construidas (`adoptedStyleSheets`), que no chocan con `style-src 'self'` |
| R8 | Reconexión | Resuelto | Con el overlay abierto se reinició el servidor: el overlay renegoció el token, recuperó el estado del agente ("Sin agente conectado" y luego su retirada) en 1,3 s sin recargar. El evento en vuelo terminó en error "Servidor reiniciado" porque la cola solo vive en memoria |

### Medidas

| Medida | Valor | Nota |
| --- | --- | --- |
| Clic en Enviar hasta marca visible, agente simulado | 49 ms | Mide el canal completo sin el modelo: `POST`, entrega por SSE, `reply`, WebSocket y pintado |
| Bundle del overlay | 8,5 KB gzip (19,4 KB sin comprimir) | Incluye Preact. El objetivo de ~15 KB de la fase 1 se cumple |
| Recuperación tras reinicio del servidor | 1,3 s | Primer reintento a los 0,5 s |

### Hallazgos para tener en cuenta

- El overlay añade un único `div` al `body` (el anfitrión del Shadow DOM); no cambia atributos ni estilos de ningún otro elemento. La marca verde o roja se dibuja dentro del Shadow DOM.
- Con Pick activo, el clic sobre la página se captura y se cancela; no se bloquean `pointerdown` ni `mousedown`. Es suficiente en la fase 0; el Pick completo es de la fase 1.
- Los eventos que expiran por falta de respuesta se empujan al overlay como error, de modo que la página no queda esperando.
- Playwright 1.66 pide una revisión de Chromium que no estaba descargada; las pruebas se ejecutaron con `PICKPROMPT_CHROMIUM` apuntando al Chromium ya instalado.

### Validación en una app real (2026-12-12)

- App Next 16 de prueba, pickprompt instalado desde GitHub, sesión real de Claude Code y un prompt enviado desde el navegador.
- Ciclo completo: la respuesta llegó a la página. El recuadro verde lo confirmó el usuario.
- `stats`: 1 enviado, 1 entregado, 1 respondido, 0 perdidos, 0 expirados. Entrega 14 ms; ida y vuelta 6,9 s, casi todo tiempo del modelo.
- La latencia la midió el servidor, no el navegador. El tramo del navegador se midió aparte con agente simulado (49 ms).
- Muestra de un solo evento: sirve como prueba del ciclo, no como medida estadística.

## Change 2b — `phase0-install-skill` (2026-12-12)

- Instalación desde GitHub: pnpm 10.34 exige autorizar la compilación con la clave `pickprompt@<url>#<commit>`; `/pickprompt init` la toma del error y repite. Al actualizar hay que autorizar de nuevo.
- `npx skills add` sin `-a claude-code` puede dejar la skill solo en `.agents/skills/`, que Claude Code no reconoce como comando. La orden documentada lleva `-a claude-code`.
- `project/examples/` está fuera de git por decisión del usuario: las pruebas de navegador de R6 a R8 solo existen en local.
- R9 (instalación por prompt) sigue pendiente para el change 3; Rupert queda aplazado.

## Aviso de seguridad de `npx skills add` (2026-12-12)

El instalador muestra una auditoría de Snyk con riesgo medio y tres puntos:

| Aviso | Qué señala | Cómo se resuelve |
| --- | --- | --- |
| W011 | Quien llegue al servidor local puede enviar instrucciones al agente | F1.22, orígenes permitidos. Debe estar antes de que Claude edite código |
| W012 | Se instala y ejecuta código de GitHub sin fijar versión | F5.6, publicación en npm con versión fija |
| W013 | La instalación cambia la configuración del proyecto | Es lo esperado; `init` pide confirmación obligatoria |

En una instalación por prompt, Claude se saltó la confirmación de la raíz; se endureció `init.md`.

## Change 3 — `phase0-install-and-findings` (2026-12-12)

### Instalación por prompt (R9)

- Frase usada: "Instala pickprompt desde github.com/haui-ju/pickprompt en este proyecto y déjalo listo."
- Claude leyó `INSTALL.md`, instaló la skill y el paquete en el último commit y ejecutó `init`. `tsc` y, en una pasada anterior, `pnpm build` sin errores.
- Después, `/pickprompt live`, un "hola" desde la página con su respuesta y `/pickprompt stop`: el servidor dejó de responder.

### Límites observados

- La app de prueba no partió de cero: `pickprompt` ya era dependencia.
- Las sesiones estaban en modo automático. En una pasada, ese modo bloqueó `npx skills add` y Claude pidió al usuario ejecutarlo; en las siguientes no lo bloqueó.
- En una pasada Claude omitió la confirmación; se endureció `init.md` y después preguntó.
- `live` antepuso `cd` a los comandos, que así no coinciden con `allowed-tools`. Se corrigió `live.md`, sin volver a probarlo. R5 con la skill instalada en otro proyecto queda sin verificar fuera del modo automático.
- Solo Next con App Router y pnpm. Rupert queda aplazado.

### Decisión de la fase 0

Los nueve riesgos tienen veredicto y ninguno bloquea. Se continúa con el MVP 1, sin plan B.


## Corrección de R5 (2026-12-12)

R5 se dio por resuelto con sesiones que, en las pruebas con la app, estaban en modo automático. En una sesión nueva con permisos normales, los dos `pickprompt reply` pidieron aprobación y la página terminó en `timeout`.

Causa: los permisos de `allowed-tools` de una skill se retiran al terminar el turno que la invocó, y cada evento del navegador se atiende en un turno posterior. La documentación indica que para toda la sesión hacen falta reglas en la configuración de permisos.

Veredicto de R5: **no resuelto fuera del modo automático**.
