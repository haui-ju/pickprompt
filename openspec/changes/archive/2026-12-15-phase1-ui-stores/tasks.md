# Tasks

## 1. Línea base y capa nueva

- [x] 1.1 Anotar la línea base con el script de medida y comprobar que el volcado de estilos de la línea base sigue valiendo. Verificación: cargador 1946, panel 31734, `capture` 11137, `markdown` 8627, `pause` 8251, `selection` 1506, `dialogs` 21039; `ui` 262 y `architecture` 68; el volcado de estilos de ahora es idéntico al guardado.
- [x] 1.2 Añadir la capa `global-store` a `findLayering` (importa de `global-store` y `lib`; `components-app` puede importar de ella) y su prueba, dejando por ahora `ui/src/app/store/` permitido para `components-app`. Verificación: un archivo de `global-store` que importa de `components-app` falla; uno de `components-app` que importa de `global-store` pasa; pruebas de `architecture` en verde.

## 2. Gancho genérico y carpetas sencillas

- [x] 2.1 Mover `useStore` a `lib/store` con su `index.ts` y actualizar quienes lo importan. Verificación: `typecheck` y pruebas en verde; el `index` reexporta solo lo que se usa.
- [x] 2.2 Crear `global-store/session/` (`session.ts` con el objeto y el tipo `Session`, `startSession.ts`) y `global-store/bus/BusMessage.ts`, y hacer que `entries/panel.ts` y `App` importen el tipo de allí en lugar de que `App` lo reexporte. Verificación: `typecheck` y pruebas en verde.
- [x] 2.3 Mover `dockStore` a `global-store/dock/`, `serverStore` a `server/`, `threadStore` a `thread/` con `ThreadEntry.ts` (que sale de `AnswerPanel`) y `logStore`, `templateStore` a sus carpetas, partiendo `matchingLogs`, `attachedLogs`, `selectedTemplate` y `stylesFor` en un archivo cada uno. Verificación: `typecheck` y pruebas en verde; `AnswerPanel` importa `ThreadEntry` del estado y no al revés.
- [x] 2.4 Mover `draftStore` a `global-store/draft/` con `textOf`, `writtenDrafts`, `mostFrequent`, `currentDraft`, `editDraft`, `saveEditing`, `useCanSendDrafts` y `useSendLabel` en archivos propios, y la prueba de `mostFrequent` a `test/global-store/draft/`. Verificación: `typecheck`, pruebas de multi-pick y `mostFrequent` en verde.
- [x] 2.5 Mover `attachFiles` (partido en `attachFiles`, `captureTarget` y `removeAttachment`), `closeComposer`, `copyContext` y `pinHover` a `global-store/composer/`. Verificación: `typecheck` y pruebas de adjuntos en verde; medida del panel sin aumento.

## 3. Motor de selección

- [x] 3.1 Dejar `pickStore` solo con el estado y mover a `global-store/pick/` las funciones `locateSource`, `hoverElement`, `selectElement`, `pinElement`, `beginPick`, `beginArea`, `cancelPick`, `togglePick`, `toggleMulti` y `toggleArea`, con la recursión de `pin` y `begin` resuelta como indica `design.md`, y cambiar los 8 puntos de llamada (`Dock`, `App`, `PickTray`, `dockStore`, `startSession`…). Verificación: `typecheck`, pruebas de multi-pick, dock y plantillas en verde; sin ciclos entre `pick/` y `dock/`; medida del panel sin aumento.

## 4. Partir requestStore

- [x] 4.1 Mover a `global-store/request/` los tipos (`SentRequest`, `NumberedMark`, `Reply`, `Submission`, `Live`) y `addActivity`, y escribir las piezas puras `buildPickBody`, `marksOf`, `describeSendFailure` y `endedLive`, cada una con su prueba. Verificación: las pruebas nuevas pasan sin tocar el store; `LiveActivity` importa `Live` y `addActivity` del estado.
- [x] 4.2 Crear `composerStore` (`text`, `attachments`, `position`) y `outcomeStore` (`result`, `live`, `liveId`, `cardTarget`, `mark`, `pickMarks`, `markTimer`), dejar en `requestStore` solo `requests`, `sending`, `queue` y `earlyReplies`, y actualizar los lectores (`Composer`, `SlotMark`, `AttachmentChips`, `ElementCard`, `ElementMark`, `RequestStatus`, `AnswerPanel`, `Dock`, `QueueList`, `copyContext`, `pinHover`, `editDraft`, `attachFiles`). Verificación: `typecheck` y todas las pruebas de `components-app/App/` en verde; el volcado de estilos calculados no cambia.
- [x] 4.3 Pasar el envío a funciones: `waitForSource`, `runSending`, `completeTarget`, `submitRequest`, `submitPicks`, `submitQueue`, `finishSend`, `trackRequest`, `sendRequest` y `sendDrafts`, usando `runSending` y `waitForSource` en lugar del bloque repetido, con pruebas de `waitForSource` (temporizadores falsos) y de `runSending`. Verificación: pruebas de cola, preguntas y multi-pick en verde; `Composer`, `PickList` y `PickTray` importan las funciones.
- [x] 4.4 Pasar las respuestas y acciones restantes a funciones: `showReply`, `showInterrupted`, `startLive`, `openInThread`, `receiveQueue`, `findRequest`, `dropRequest`, `markOf`, `followUp`, `retryRequest`, `cancelRequest`, `giveUpRequest`, `dismissOutcome` y `clearFinished`, y crear `bus/routeMessage` con su prueba (cola, respuesta adelantada e interrumpido). Verificación: pruebas de cola, preguntas y registros en verde; `requestStore` no contiene ninguna función de lógica.
- [x] 4.5 Ampliar `startSession` a todos los stores nuevos con una prueba que rellena cada store, inicia una sesión y comprueba que vuelven al estado inicial. Verificación: la prueba pasa; `ui/src/app/` ya no existe.

## 5. Reglas y documentación

- [x] 5.1 Activar en `project/architecture/` las reglas de comentarios, símbolo principal y exports sobre `ui/src/global-store`, quitar la excepción provisional de `app/store` de `findLayering`, y añadir la comprobación de que `ui/src/app` no existe. Verificación: pasan con el código movido y fallan al introducir a propósito un import de `components-app` desde `global-store`, dos stores en un archivo, una función junto a un store y la carpeta `ui/src/app`.
- [x] 5.2 Mover `ui/test/` para repetir la estructura (`test/app/store/` desaparece) y comprobar que las pruebas de componentes importan el estado de `global-store`. Verificación: las pruebas de `ui` pasan y `test/` no tiene ninguna carpeta que no exista en `src/`.
- [x] 5.3 Actualizar `.claude/rules/code-quality.md` ("Panel: componentes y estado"), `docs/SOLUTIONS.md` y la fila 10 de `docs/ROADMAP.md`. Verificación: ningún documento nombra `ui/src/app/store/` y la regla describe lo que comprueba la prueba de arquitectura.
- [x] 5.4 Pasar `pnpm build`, `typecheck`, `lint`, `format:check`, `pnpm test` y los e2e de `examples/more/basic` (59 pasan, 8 omitidas) y `examples/app` (66 pasan, solo falla "la tarjeta de avance sale arriba a la izquierda", preexistente) con el agente simulado arrancado en el mismo comando. Verificación: mismos números que la línea base más las pruebas nuevas, pesos dentro de los límites (cargador 1946, panel 31808) y volcado de estilos idéntico al de la línea base en los 12 estados y en la galería.
