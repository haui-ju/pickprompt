# Design

## Fuente de verdad

`docs/design/mockup.html`: botón `multi` y `pins` en la barra (`renderDock`), `.pin` / `.pin.empty`, `composer(node, value, index)` con `savepick`, `.tray` (`list`, `clearpicks`, `sendall`) y `.draft` (lista editable). Esta pieza se copia de ahí; no se inventa nada.

## Estado

- `pickStore.multi`: modo multi activo. En modo multi, el `onPick` agrega un borrador vacío y vuelve a armar el pick (el modo no termina tras cada clic). Escape o el botón de la mira lo apagan y vacían `draftStore.drafts`.
- `draftStore`: sigue siendo la lista de picks; gana `pinsHidden`, `update(index, cambios)` y `clear()`. `moveUp` se elimina (la maqueta no ordena) y `remove` se mantiene.
- `editDraft(index)` abre la caja de ese pick sin detener el modo pick; `saveEditing()` guarda de vuelta lo escrito (aunque el texto esté vacío) al cerrar la caja, al pulsar ✓ y antes de editar otro pick.
- `currentDraft(keepEmpty)`: con `keepEmpty` devuelve el borrador aunque el texto esté vacío.
- Al enviar se ignoran los picks sin texto; "Enviar todo" se desactiva si ninguno tiene texto. Con un solo pick con texto se manda el evento de siempre.

## Interfaz

- `PinMarks` (carpeta propia): un `Pin` por borrador, posición fija en la esquina superior derecha del elemento con `useElementRect`; `onPointerEnter` abre su caja y `onPointerLeave` la cierra a los 320 ms salvo foco con texto (comportamiento de la maqueta).
- `PickTray`: barra sobre la barra (dentro de `dock-tray`) con los tres botones. `PickList`: panel fijo abajo a la derecha, con `Field` por pick, origen (`formatTarget`), `TypePicker` y quitar.
- `TypePicker` pasa a recibir `chosen` y `onChoose(key)` para servir a la caja y a la lista; el estado global de la caja sigue en `templateStore`.
- Los números sobre los elementos ya enviados (`pickMarks`) siguen con `Highlight`; los borradores dejan de dibujarse como `Highlight` y se dibujan como pines.
- El icono de la mira (`multi`) y el del ojo (`eye`) se toman de la maqueta.

## Presupuesto

El panel sube a 27 KB gzip (27.648 B). El cargador sigue en 1,6 KB. La captura y los diálogos siguen bajo demanda.
