# Design

- **Protocolo:** `selectionSchema` es una unión discriminada por `kind` (`text` ahora, `area` en F4.2) dentro de `elementSchema`; `text` máx. 500 caracteres.
- **Arrastre:** `startPick` registra `pointerdown` y `pointerup` antes de `blockPressEvents` (que cancela la selección nativa). Si el puntero se movió más de 6 px, avisa a `drag(start, end)`, traga el `click` posterior y espera la respuesta: con texto, hace el pick con la selección; sin texto, hace el pick normal del elemento bajo el puntero.
- **Bundle `selection`:** `read(doc, start, end)` convierte los dos puntos en un `Range` con `caretPositionFromPoint` (o `caretRangeFromPoint`) y devuelve el elemento contenedor, el texto normalizado y el rango. Se carga bajo demanda; `app.js` solo conoce la forma de la respuesta.
- **Marca:** estado `text` de `Highlight` (subrayado); un componente toma los rectángulos del rango y se reposiciona con el mismo gancho que los elementos.
- **Multi-pick:** una selección crea un pin con su `selection` en el `target`; no pinta la marca de texto.
