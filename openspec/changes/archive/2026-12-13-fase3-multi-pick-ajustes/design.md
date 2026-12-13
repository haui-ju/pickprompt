# Design

- **Origen:** `describeOrigin(target)` devuelve `{ label, path }`: con archivo, `<tag> archivo:línea` y ese camino; sin archivo, `<tag> … > a > b > c` (últimas tres anidaciones) y el selector completo. El HTML sale de `element.outerHTML` recortado a 600 caracteres al abrir el tooltip. Componente `TargetLabel` con el tooltip enriquecido.
- **Tooltip:** `Tooltip` gana `header` (cabecera) y modo enriquecido con `pointer-events` activos y un puente invisible sobre el hueco para que el cursor pueda pasar del elemento al tooltip. La visibilidad pasa de `:hover, :focus-within` a `:hover, :has(:focus-visible)`.
- **Desplegable de tipo:** `TypePicker` posiciona su menú con `position: fixed` desde el rectángulo del botón, para no quedar recortado por el panel.
- **Modo:** `draftStore.mode` (`single` por defecto | `each`) y `draftStore.message`. `setMode` une los textos con `\n` al pasar a `single` y mueve el mensaje al primer pick al pasar a `each`. En `single`, `editDraft` y `saveEditing` leen y escriben `message`.
- **Envío:** `single` manda `prompt = message` y picks sin `prompt`; `each` como hasta ahora. `Connection.sendPicks` recibe el `prompt` del evento. Reintentar un envío conserva el modo y el mensaje.
- **Interruptor:** componente `Switch` (rol `switch`) en `components/`.
