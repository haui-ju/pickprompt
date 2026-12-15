# Design

## Context

Motivación y medición en `proposal.md` (Why). Lo que condiciona el enfoque:

- **Es el change con más lógica.** `requestStore` y `pickStore` contienen temporizadores (marcas), respuestas que llegan antes que el pedido (`earlyReplies`), la cola y el motor de selección. Las pruebas que los cubren son las de `components-app/App/` (cola, preguntas, multi-pick, plantillas, registros, adjuntos, dock) más los e2e de `examples/app` y `examples/more`; solo 4 archivos de prueba tocan los stores directamente (`draftStore`, `dockStore`, `logStore`).
- **Margen de peso del panel: 10 bytes** (31734 de 31744, cargador 1946 de 1946). Separar módulos no cambia el código empaquetado, pero pasar acciones a funciones lo sube: fuera del store hay que escribir `pickStore.getState()` donde dentro bastaba `get()`. Medido al aplicar: 31799 bytes con la deduplicación de `submit` y `submitPicks`, 55 por encima. El usuario decidió subir el límite lo mínimo, a **31808 bytes** (31 KB más 64).
- **Cómo se usan los stores.** `useStore(store, selector)` en los componentes; `store.getState()` y `store.setState()` en la lógica; `session` es un objeto mutable único que `startSession` rellena con `Object.assign` y que da acceso a la conexión, el host y las funciones de los bundles bajo demanda.
- **Lo que ya existe y se reutiliza:** la prueba de arquitectura con `findLayering` (tabla de capas), `moveFiles2.py` del scratchpad, el volcado de estilos calculados y las capturas de `visual.mjs`, y el patrón de estado compartido `Symbol.for`.
- **Criterio del usuario sobre estado local.** Un store es de un componente solo si únicamente lo leen y escriben ese componente y sus hijos. Medido sobre los 8 stores actuales, ninguno lo cumple (ver `proposal.md`), así que todo el estado queda en `global-store`.

## Goals / Non-Goals

**Goals:**
- Un store por archivo, una carpeta por tema, y la lógica fuera del store, en funciones de un símbolo por archivo.
- Que el estado no conozca ninguna pantalla, con una regla de capas que lo impida.
- Partir `requestStore` por temas y extraer las piezas puras como cajas negras con prueba propia.
- Que no cambie ningún comportamiento.

**Non-Goals:**
- Mover estado a los componentes y las banderas de pantalla (`listOpen`, `composing`, `thread.open`): quedan globales.
- Cambiar la forma en que fluye un pedido, la cola o las marcas.
- Cambiar la API pública de los componentes más allá de dónde importan las acciones.

## Decisions

- **Estructura de `ui/src/global-store/`.** Una carpeta por tema; `ui/src/app/` desaparece.

  | Carpeta | Contenido |
  | --- | --- |
  | `session/` | `session.ts` (el objeto único y el tipo `Session`) y `startSession.ts` (restablece todos los stores) |
  | `bus/` | `BusMessage.ts` (tipo) y `routeMessage.ts` (despacha cada mensaje del servidor al store que corresponde) |
  | `dock/` | `dockStore.ts` (`open`, `paused` y sus cuatro acciones, que solo mueven ese estado y el de `pick`) |
  | `pick/` | `pickStore.ts` (solo estado) y las funciones `togglePick`, `toggleMulti`, `toggleArea`, `cancelPick`, `beginPick`, `beginArea`, `selectElement`, `pinElement`, `hoverElement` y `locateSource` |
  | `composer/` | `composerStore.ts` (`text`, `attachments`, `position`), `attachFiles`, `captureTarget`, `removeAttachment`, `closeComposer`, `copyContext` y `pinHover` |
  | `draft/` | `draftStore.ts`, `textOf`, `writtenDrafts`, `currentDraft`, `editDraft`, `saveEditing`, `mostFrequent`, `useCanSendDrafts` y `useSendLabel` |
  | `request/` | `requestStore.ts` (`requests`, `sending`, `queue`, `earlyReplies`), `outcomeStore.ts` (`result`, `live`, `liveId`, `cardTarget`, `mark`, `pickMarks`, `markTimer`), los tipos (`SentRequest`, `NumberedMark`, `Reply`, `Submission`, `Live`) y las funciones de envío, respuesta y cola (abajo) |
  | `thread/` | `threadStore.ts` y `ThreadEntry.ts` |
  | `server/` | `serverStore.ts` |
  | `template/` | `templateStore.ts`, `selectedTemplate`, `stylesFor` |
  | `logs/` | `logStore.ts`, `matchingLogs`, `attachedLogs` |

  Dónde va el criterio de "un store por tema": `draft/` es la lista de picks del multi-pick (el compositor de un solo pedido es `composer/`), y `request/` es el ciclo del pedido enviado.
- **Partir `requestStore` en tres stores, no uno por campo.** Los campos se agrupan por quién los lee. `composerStore` es lo que escribe el usuario antes de enviar (lo leen `Composer`, `SlotMark`, `AttachmentChips` y la lógica de `editDraft`, `copyContext` y `pinHover`). `outcomeStore` es lo que se muestra sobre el último pedido (lo leen `ElementCard`, `ElementMark`, `RequestStatus` y `AnswerPanel`). `requestStore` es la contabilidad de pedidos (`Dock`, `QueueList`, `ElementMark`). Alternativas descartadas: un store por campo (demasiadas suscripciones y ninguna cohesión) y dejar un solo store con las acciones en archivos (no separa lo que se lee desde pantallas distintas).
- **Las acciones del store pasan a funciones.** `requestStore` pierde `send`, `sendDrafts`, `followUp`, `cancel`, `giveUp`, `retry`, `dismiss`, `clearFinished` y `receive`, que pasan a `sendRequest`, `sendDrafts`, `followUp`, `cancelRequest`, `giveUpRequest`, `retryRequest`, `dismissOutcome`, `clearFinished` y `routeMessage`. Son 11 puntos de llamada, que importan la función en lugar de leerla del store. Es la regla ya vigente ("solo hay una acción cuando hace algo más que asignar") aplicada a rajatabla: lo que mueve más de un store no vive dentro de uno.
- **Las funciones de `request/` y su orden de dependencias** (cada flecha es "importa de"; no hay ciclos):
  - Puras (cajas negras con prueba): `buildPickBody` (picks, mensaje y objetivos a cuerpo, adjuntos numerados y pregunta), `marksOf` (pedido y resultados a marcas), `describeSendFailure` (error a texto), `endedLive` (actividad en vivo y cierre) y `addActivity`.
  - Pequeñas con un store: `findRequest`, `dropRequest`, `markOf`, `startLive`, `openInThread`, `receiveQueue`, `finishSend`.
  - Envío: `waitForSource` (espera la fuente con límite de tiempo) y `runSending` (marca `sending`, captura el fallo y lo libera; sustituyen el bloque repetido de `submit` y `submitPicks`) son las comunes; `completeTarget` arma el objetivo; `submitRequest`, `submitPicks` y `submitQueue` envían; `trackRequest` registra lo enviado y aplica una respuesta adelantada.
  - Respuesta: `showReply` y `showInterrupted`.
  - Acciones públicas: `sendRequest`, `sendDrafts`, `followUp`, `retryRequest`, `cancelRequest`, `giveUpRequest`, `dismissOutcome`, `clearFinished`.
  - `routeMessage` (en `bus/`) usa `showReply`, `showInterrupted`, `receiveQueue`, `addActivity` y `recoverInflight` (de `lib/connection`).
- **`pickStore` solo guarda estado.** El motor (`selectElement`, `pinElement`, `beginPick`, `beginArea`, `hoverElement`) y las acciones (`togglePick`, `toggleMulti`, `toggleArea`, `cancelPick`) pasan a funciones. Hoy `pin` y `begin` se llaman entre sí dentro de un archivo; separadas serían un ciclo. Se resuelve así: `pinElement` solo añade el pick al borrador, y `beginPick(true)` es quien, al recibir un pick, llama a `pinElement` y vuelve a empezar. El orden de efectos es el mismo que ahora (guardar la edición, localizar, añadir, cerrar el compositor y volver a armar el selector).
- **Las piezas de pantalla se mueven al estado, no al revés.** `ThreadEntry` pasa a `global-store/thread/`; `Live` y `addActivity` a `global-store/request/`. Los componentes (`AnswerPanel`, `LiveActivity`…) importan de allí; una regla de capas impide la dirección contraria.
- **`useStore` a `lib/store`.** Enlaza cualquier store de `zustand` con `preact` y no conoce la aplicación, así que cumple la definición de librería. `index.ts` reexporta `useStore`; los componentes y los ganchos `useCanSendDrafts` y `useSendLabel` la importan de ahí.
- **`startSession` reinicia todos los stores.** Se amplía a los dos nuevos (`composerStore`, `outcomeStore`) y conserva lo que ya hace: parar el selector, cancelar el temporizador de marcas y reponer `earlyReplies` con un `Map` nuevo. `logStore` no se reiniciaba y sigue sin hacerlo.
- **Capa `global-store`.** `findLayering` pasa a tener `global-store` (importa de `global-store` y `lib`) y `components-app` pasa a poder importar de `global-store`; desaparece la excepción provisional de `app/store`. La regla de símbolo principal y la de exports se aplican a `global-store`.
- **Pruebas.** `test/` repite `src/`: las pruebas que tocan stores se mueven a `test/global-store/` o siguen en `test/components-app/App/` con las rutas nuevas. Pruebas nuevas, solo de comportamiento observable: `buildPickBody`, `marksOf`, `describeSendFailure`, `endedLive`, `waitForSource` (con temporizadores falsos), `runSending` y `routeMessage`.
- **Documentación.** `.claude/rules/code-quality.md` (sección "Panel: componentes y estado" nombra `ui/src/app/store/`), `docs/SOLUTIONS.md` (línea de estado del overlay) y `docs/ROADMAP.md` (fila 10). La regla se edita con la aprobación del usuario.

## Risks / Trade-offs

- [Una acción movida a función cambia el orden de efectos y rompe cola, marcas o respuestas adelantadas] → se mueve de una en una, con `typecheck` y las pruebas de `components-app/App/` después de cada una, y los e2e de `examples/app` y `examples/more` al final; el orden de efectos de `pin`/`begin` se conserva (ver arriba).
- [El panel supera 31744 bytes: tenía 10 de margen] → ocurrió (31799). Se recortó lo posible sin cambiar comportamiento (reinicio de sesión con `resetStore`, un solo temporizador en `waitForSource`, `restartPick`) y se preguntó al usuario, que subió el límite a 31808. Los specs `ui-components`, `code-architecture` y `overlay-roundtrip` y la prueba de tamaños llevan el valor nuevo.
- [`startSession` olvida reiniciar un store nuevo y una sesión hereda estado] → hay una prueba que rellena cada store, inicia una sesión nueva y comprueba que vuelve a su estado inicial (escenario de la spec).
- [Los componentes se suscriben a un store distinto del que pensaban y dejan de actualizarse] → `typecheck` lo detecta (los campos ya no existen en el store viejo) y las pruebas de componentes y el volcado de estilos calculados cubren los estados visibles.
- [Más archivos pequeños (unos 60)] → cada uno con un símbolo y un nombre que dice lo que hace; las carpetas por tema evitan que la raíz crezca.
- [Las banderas de pantalla siguen globales] → decisión informada del usuario; si se quiere tratar, es un change aparte con su prueba de comportamiento.
