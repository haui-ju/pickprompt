# Design

## Context

Flujo completo, con los dos caminos de envío y la respuesta de cada uno, en `docs/design/multipick-flow.md`. Lo que condiciona el enfoque, medido en el código:

- `showReply` y `showInterrupted` abren el hilo con `openInThread(request)` solo si `!request.picks`. Una tanda lleva `picks`; un pedido de la cola no, porque `submitQueue` llama a `submitPicks([draft])` con un solo pick y `trackRequest` guarda `picks: multi ? picks : undefined`.
- El hilo (`threadStore`) guarda un elemento, un objetivo y, opcionalmente, una caja (`box`) con la que se coloca el panel (`placeNear(thread.rect …)`). Seguir preguntando (`followUp`) envía un pedido sobre ese elemento y objetivo, encadenado al último con `replyTo`, y reutiliza la misma `box` para que `openInThread` conserve las entradas anteriores.
- La tarjeta de resultado (`ElementCard`) se oculta mientras el hilo está abierto y no hay pedido corriendo, así que no hace falta tocarla.
- Claude recibe el seguimiento en la misma sesión que la tanda (`live.md`: con `replyTo` es la continuación del pedido con ese id), por lo que no hace falta cambiar el protocolo.
- El panel tenía 9 bytes de margen (31799 de 31808). Al aplicar quedó en 31923: compactar `boundsOf` salió más pesado, así que el usuario decidió subir el límite a **31936 bytes** (31 KB más 192).

## Goals / Non-Goals

**Goals:**
- Que la tanda responda en el hilo con "Seguir preguntando" y que la cola responda en la tarjeta, sin hilo.
- No tocar el servidor, el formato del historial ni el aspecto de ninguna pieza.

**Non-Goals:**
- Permitir que un seguimiento apunte a otro pick distinto del primero salvo que el usuario lo diga en el texto.
- Cambiar la posición de la tarjeta de resultado.

## Decisions

- **Marca `queued` en el pedido enviado.** `SentRequest` gana `queued?: boolean`, que `submitQueue` pone a verdadero a través de un parámetro de `submitPicks`. `showReply` y `showInterrupted` abren el hilo si `!request.queued` en lugar de `!request.picks`. Alternativa descartada: deducirlo de que el pedido no tiene `picks`, que es justo lo que ya no distingue una cola de un pick normal.
- **Ancla del hilo de la tanda.** `openInThread` usa, para una tanda, el elemento y el objetivo del primer pick (`request.element` y `request.target` ya lo son) y una caja calculada con `boundsOf(picks.map(pick => pick.element))`. La caja no se guarda en `SentRequest.box`, porque `markOf` la usa para la tarjeta y la carga (`ElementMark` dibuja la carga por pick, F3.20), y no debe cambiar.
- **`boundsOf` es una función pura de `lib/geometry`.** Recibe elementos y devuelve un objeto `Measurable` cuyo `getBoundingClientRect()` es la unión de los rectángulos de todos, calculada al pedirla para que siga a los elementos al desplazarse. Es una caja negra con su prueba.
- **Seguir preguntando no cambia.** `followUp` ya envía sobre el elemento y objetivo del hilo, con `replyTo` del último y la misma `box`; para la tanda eso es el primer pick y la unión. El tipo por defecto es Preguntar, porque la entrada de una tanda no tiene plantilla.
- **Seguimientos que la sesión no recuerda.** `live.md` indica que, ante un `replyTo` desconocido, se busque ese `id` en `.pickprompt/history/*/entry.json` y se lea la entrada: los seguimientos se guardan en la entrada del pedido original, así que el nombre de la carpeta no basta y hay que buscar dentro. Solo cuesta tokens cuando hace falta. Se descartó enviar la conversación en cada evento, que crece con cada pregunta.
- **Características.** F3.21 describe la respuesta de la tanda; F3.19 deja de decir "cada uno como un pick normal" y dice dónde se ve su respuesta.

## Risks / Trade-offs

- [El panel superó 31808 bytes (31923)] → se intentó recortar y se preguntó al usuario, que subió el límite a 31936. Los specs `code-architecture`, `ui-components` y `overlay-roundtrip` y la prueba de tamaños llevan el valor nuevo.
- [Un seguimiento de la tanda se interpreta solo sobre el primer pick] → Claude ve la tanda completa por `replyTo`; la limitación se documenta en `docs/design/multipick-flow.md` y en el requisito.
- [Pruebas de la tanda que esperan la tarjeta] → se revisan las pruebas de `components-app/App/multipick.test.tsx` y los e2e de multi-pick de `examples/more` (`mvp3.spec.ts`) y se actualizan solo las que comprobaban la tarjeta de la tanda, sin cambiar lo que verifican del estado por pick.
- [La ventana de respuesta de la tanda queda lejos de algún pick] → se coloca junto a la caja que engloba todos y es movible con su asa, como la de un pick normal.
