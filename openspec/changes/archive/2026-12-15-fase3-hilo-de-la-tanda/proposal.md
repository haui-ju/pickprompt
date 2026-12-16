# Proposal

## Why

Al probar el multi-pick en Rupert, el usuario encontró que las dos formas de enviar se comportan al revés de lo que esperaba. Medido en el código (solo lectura):

- **Tanda** (todos los picks en un solo evento, con mensaje único o por elemento): la respuesta se ve en la **tarjeta de resultado**, sin hilo y sin "Seguir preguntando". `showReply` solo abre el hilo si el pedido no tiene `picks`, y una tanda siempre los tiene. Es lo que el usuario veía como "no me deja seguir chateando".
- **Cola** (un evento por pick): cada respuesta abre el **hilo con "Seguir preguntando"**, como un pick normal, porque cada evento se envía sin `picks` (F3.19: "cada uno como un pick normal").

El usuario quiere que la tanda funcione casi igual que un pick normal, con chat para seguir preguntando, y que en la cola, donde cada mensaje es un pick distinto, no haya chat. El flujo completo está en `docs/design/multipick-flow.md`.

## What Changes

- **Tanda:** su respuesta abre el mismo hilo de respuesta que un pick normal (movible, con "Seguir preguntando"), colocado junto a la caja que engloba todos los picks. Las marcas numeradas por pick se mantienen. El seguimiento es una pregunta normal encadenada a la tanda (`replyTo`), anclada al primer pick; Claude la recibe en su misma sesión, así que ve la tanda entera.
- **Cola:** la respuesta de cada pick se ve en la tarjeta de resultado, sin hilo ni "Seguir preguntando". La cola, sus marcas, su historial y su reintento no cambian.
- Un pedido enviado en cola se marca como tal (`queued`) para que `showReply` y `showInterrupted` sepan si abren el hilo.
- Una función pura nueva, `boundsOf`, calcula la caja que engloba varios elementos.
- Características: se añade F3.21 (la tanda responde en el hilo) y se reescribe la parte de F3.19 que decía "cada uno como un pick normal".

- La skill `live` añade una línea: si llega un `replyTo` que la sesión no recuerda (por ejemplo tras `/clear`), busca ese `id` en `.pickprompt/history` y lee esa entrada antes de responder.

Sin cambios en el servidor, el protocolo ni el formato del historial.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities
- `code-architecture`, `ui-components` y `overlay-roundtrip`: el límite del panel sube de 31808 a 31936 bytes (decisión del usuario).
- `claude-skill`: requisito nuevo sobre los seguimientos que la sesión no recuerda.
- `multi-pick`: "Enviar en cola" pasa a decir que la respuesta de cada pick se ve en la tarjeta, sin hilo; y un requisito nuevo, "Respuesta de la tanda", describe el hilo con "Seguir preguntando" para la tanda.

## Impact

- `ui/src/lib/geometry/` (`boundsOf`), `ui/src/global-store/request/` (`SentRequest`, `submitPicks`, `submitQueue`, `openInThread`, `showReply`, `showInterrupted`) y las pruebas de `ui/test/components-app/App/` y `ui/test/lib/geometry/`.
- `docs/FEATURES.md` (F3.19 y F3.21), `docs/ROADMAP.md` (fila 13 de la fase 3) y `docs/design/multipick-flow.md`.
- `project/skills/pickprompt/references/live.md`.
- Fuera de alcance: el servidor, el formato del historial, el aspecto del hilo y de la tarjeta (la maqueta manda y el hilo ya existe en ella), y la prueba preexistente "la tarjeta de avance sale arriba a la izquierda", que contradice la posición actual de la tarjeta.
