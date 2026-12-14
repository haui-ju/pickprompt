# Design

- **Origen en multi-pick:** `pin` guarda la promesa `locating` y, al resolverse, `draftStore.applySource(element, source)` actualiza el `target` del borrador.
- **Deshabilitados:** el navegador no emite `click` sobre ellos pero sí `pointerup`; `startPick` escucha `pointerup` (registrado antes de bloquear eventos) y elige solo si el objetivo está `:disabled`. `createLayers.withoutPointer` busca, entre los descendientes del elemento que recibe el clic (nunca `body`/`html`), el más profundo con `pointer-events: none` que cubra el punto.
- **Tipo único:** `draftStore.typeMode` (`single` por defecto); `mostFrequent` en `app/store/` devuelve el más repetido y, a igualdad, el primero. En modo único todos los borradores comparten `template`; los nuevos heredan el del primero.
- **Lista:** cabecera, interruptores, lista con scroll y pie con `Field` (con `autoFocus`) y `TypePicker`. `Tooltip` gana `beside`: ancla el tooltip al borde izquierdo del contenedor indicado.
- **Barra al iniciar:** el cargador guarda `pp:off` en `sessionStorage` solo al minimizar; sin él, activa el panel al cargar. El botón usa `light-dark()` y `localStorage['pp:theme']`, que escribe `applyTheme`.
- **Presupuesto:** el panel pasa de 27 KB; la decisión del nuevo límite queda al usuario (ver notas del cierre).
