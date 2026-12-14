# Design

- **Formato:** `## Pedido` con viñetas `Elemento` (`<tag> en archivo:línea` o selector), `Selector`, `Selección` (texto entre comillas, o área con medidas y elementos), `Mensaje`; si hay logs, `### Logs` con `[nivel] texto`. Es una función pura (`buildMarkdown`).
- **Dónde corre:** todo en el bundle `markdown`; el panel solo pasa `{ message, target, logs }`.
- **Portapapeles:** `navigator.clipboard.writeText`; si falla, el toast avisa «No se pudo copiar».
- **Toast compartido:** `showToast(title, body, css?)` extraído de `showPauseToast` (segundo uso real).
