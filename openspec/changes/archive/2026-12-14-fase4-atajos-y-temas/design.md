# Design

- **Servidor:** `ShortcutsService` mantiene los atajos en memoria (cargados de `shortcuts.yaml` al arrancar), valida con el esquema de Zod (formato y combinaciones únicas) y reescribe el archivo completo con sus comentarios. `shortcuts.controller` expone `GET/PUT/DELETE /shortcuts` (con token). El handshake devuelve los cinco atajos como `{ name, signature }`.
- **Pick en caliente:** el cargador lee `bridge.key` en cada pulsación, así que el panel solo actualiza `window.__pp.key` al cambiar Pick; no hace falta recargar.
- **Atajos en el panel:** un solo listener de `keydown` en captura en `App` compara con las firmas de Área, Pausa y Markdown (solo con la barra abierta; Markdown solo con el compositor abierto). Es una comparación de cadenas por pulsación.
- **Diálogo:** bundle `dialogs` (ya bajo demanda). Graba la combinación con `event.code` y modificadores y la manda al servidor; si el servidor la rechaza (formato, reservada o repetida) la fila muestra el motivo.
- **Look y tema:** el servidor entrega en el handshake `themeCss` = preset de `look` + `.pickprompt/theme.css` (máx. 20 KB). El panel lo adopta como una hoja más del shadow root, después de los tokens (una hoja construida no choca con CSP estricta). Los tokens de Rupert reales (`rpx-*`) no se conocen todavía: el preset usa la paleta de la maqueta y es un solo archivo (`looks.ts`) para mapearlos después.
