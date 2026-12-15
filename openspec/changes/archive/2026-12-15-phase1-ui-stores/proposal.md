# Proposal

## Why

Es el change 4 de 4 de la limpieza de código (`phase1-clean-backend`, `phase1-ui-lib` y `phase1-ui-components` ya están archivados). Cubre el estado global del panel, lo último que queda de `ui` sin ordenar. Lo que mide el código hoy (solo lectura):

- **`ui/src/app/` solo contiene `store/`**, con 22 archivos sueltos que mezclan 8 stores, 9 funciones de lógica, 3 ganchos, el objeto de sesión y un tipo, y es lo único que impide eliminar la carpeta `app/`.
- **`requestStore.ts` tiene 401 líneas y hace seis cosas**: el borrador del compositor (`text`, `attachments`, `position`), el envío (`submit`, `submitPicks`, `submitQueue` y sus ayudas), las respuestas (`showReply`, `showInterrupted`), la actividad en vivo y las marcas, la cola, y el enrutado de mensajes del servidor (`receive`, casi la mitad de él habla con `serverStore` y `templateStore`). `submit` y `submitPicks` repiten el mismo bloque `sending`/`try`/`catch`/`finally` y la misma espera de la fuente (`Promise.race([locating, wait(...)])`).
- **El estado depende de las pantallas.** `requestStore` y `threadStore` importan de `components-app` el tipo `ThreadEntry` y el tipo y la función de `LiveActivity/addActivity`. La capa de abajo conoce la de arriba.
- **Hay 4 archivos con más de un símbolo principal**: `draftStore` (`draftStore`, `textOf`, `writtenDrafts`), `logStore` (`logStore`, `matchingLogs`, `attachedLogs`), `templateStore` (`templateStore`, `selectedTemplate`, `stylesFor`) y `attachFiles` (`attachFiles`, `captureTarget`, `removeAttachment`). `pickStore` y `requestStore` exportan uno solo, pero mezclan el estado con la lógica que lo mueve.
- **`useStore` es un gancho genérico** (enlaza cualquier store de `zustand` con `preact`) que vive entre los stores.
- **Los consumidores de las acciones son pocos.** Las 9 acciones de `requestStore` se llaman desde 11 puntos y solo 4 archivos de prueba tocan los stores, así que mover la lógica a funciones es barato.

Se aplicó tu criterio (un store es local si solo lo leen y escriben un componente y sus hijos) a los 8 stores y ninguno lo cumple del todo: el motor de selección escribe el estado que leen varios componentes, y la lógica de envío lee los registros y los adjuntos. Por eso este change **no mueve estado a los componentes**; las banderas de pantalla (`listOpen`, `composing`, `thread.open`) quedan como están y se pueden tratar después en un change aparte, con su propia prueba de comportamiento.

## What Changes

- **`ui/src/global-store/`** (nombre decidido por el usuario) con una carpeta por tema: `session`, `bus`, `dock`, `pick`, `composer`, `draft`, `request`, `thread`, `server`, `template` y `logs`. Cada store en su archivo, con su estado y solo las acciones que no hacen más que asignar; lo demás son funciones en archivos propios. `ui/src/app/` desaparece.
- **`requestStore` se parte por temas:** `requestStore` (pedidos, envío en curso, cola y respuestas adelantadas), `composerStore` (texto, adjuntos y posición del compositor) y `outcomeStore` (resultado, actividad en vivo, marcas y tarjeta). Sus acciones pasan a funciones: `sendRequest`, `sendDrafts`, `followUp`, `retryRequest`, `cancelRequest`, `giveUpRequest`, `dismissOutcome`, `clearFinished` y el enrutado de mensajes `routeMessage`.
- **Se extraen las piezas puras**, que pasan a ser cajas negras con prueba propia: `buildPickBody`, `marksOf`, `describeSendFailure` y `endedLive`. `submit` y `submitPicks` comparten una función para el bloque de envío y otra para esperar la fuente, en lugar de repetirlos.
- **`pickStore` deja de contener el motor de selección:** el store solo guarda el estado y las funciones `togglePick`, `toggleMulti`, `toggleArea`, `cancelPick`, `selectElement`, `pinElement`, `beginPick`, `beginArea` y `hoverElement` viven aparte. Así no hay ciclos entre el store y su lógica.
- **El estado ya no conoce las pantallas:** `ThreadEntry`, `Live` y `addActivity` pasan a `global-store`, y `LiveActivity`, `AnswerPanel` y los demás los importan de allí.
- **`useStore` pasa a `lib/store`**, porque no sabe nada de la aplicación.
- Las funciones con más de un símbolo principal (`attachFiles`, `textOf`, `writtenDrafts`, `matchingLogs`, `attachedLogs`, `selectedTemplate`, `stylesFor`) pasan a un símbolo por archivo.
- Mover `ui/test/` para repetir la estructura y añadir pruebas de las piezas puras.
- Ampliar la prueba de arquitectura: capa `global-store` (importa solo `global-store` y `lib`, nunca `components` ni `components-app`), y las reglas de comentarios, símbolo principal y exports sobre `global-store`.

**Sin cambios de comportamiento.** Es la parte con más lógica: los temporizadores de las marcas, las respuestas que llegan antes que el pedido y la cola se verifican con las pruebas existentes de cola, preguntas, multi-pick, plantillas, registros y adjuntos, y con los e2e.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities
- `code-architecture`: la capa de estado (`global-store`) y sus reglas: capas de `ui` sin la excepción provisional de `app/store`, un store por archivo con la lógica en funciones, y las reglas de comentarios, símbolo principal y exports sobre `ui/src/global-store`.

## Impact

- `ui/src/` (`app/store/` desaparece, nuevo `global-store/` y `lib/store/`; se reescriben los `import` de `components-app` y de `entries/`), `ui/test/` y las reglas de `.oxlintrc.json` si hacen falta.
- `project/architecture/` (capas, `global-store`).
- `.claude/rules/code-quality.md` (sección "Panel: componentes y estado", que nombra `ui/src/app/store/`), `docs/SOLUTIONS.md` (nombra `ui/src/app/store/`) y `docs/ROADMAP.md` (fila 10).
- Fuera de alcance: mover estado a stores de componente y las banderas de pantalla (change aparte, si se quiere), el comportamiento de cualquier flujo, la estructura de componentes y las dependencias de terceros. Sin IDs de `docs/FEATURES.md`: es deuda técnica, como los changes de limpieza anteriores.
