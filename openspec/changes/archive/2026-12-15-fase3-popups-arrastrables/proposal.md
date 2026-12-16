## Why

La tarjeta de avance y resultado (cargando, procesando, salió bien o mal) no se puede mover y puede tapar lo que se quiere ver. El envío, la lista de picks y la respuesta sí se arrastran, pero cada uno repite el mismo cableado (posición, estilo, referencia y reinicio), y por eso la tarjeta se quedó sin él.

## What Changes

- Un hook `useDrag` en `ui/src/lib/drag/`: recibe la referencia de la caja que se mueve y devuelve su posición y lo que se le pone al elemento que se agarra.
- Un componente genérico `DraggablePopup` en `ui/src/components/`: caja flotante con su asa. Quien lo usa pone el contenido y dónde aparece.
- La caja de envío, la lista de picks y la ventana de respuesta pasan a usarlo, sin cambiar cómo se ven ni cómo se comportan.
- La tarjeta de avance y resultado pasa a usarlo y gana el asa arriba. La maqueta no la tiene; el usuario la aprobó.
- La barra y el botón minimizado no cambian: compartir el núcleo pasaba el cargador de 1946 bytes.
- Quedan fuera los avisos tipo toast (pausa y markdown copiado).

Feature: F3.22 (nueva; se añade a `docs/FEATURES.md`).

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `ui-components`: se añade el popup arrastrable.
- `overlay-roundtrip`: la tarjeta de avance y resultado se puede mover; límite del panel 32064.
- `ui-components` y `code-architecture`: límite del panel 32064.

## Impact

- `ui/src/lib/drag/`, `ui/src/components/DraggablePopup/` y `DragGrip/`, y `ElementCard`, `Composer`, `PickList` y `AnswerPanel` en `ui/src/components-app/`.
- Peso: el panel pasa de 31923 a 32042 bytes; el usuario aprobó subir el límite de 31936 a 32064.
- Sin cambios en `server`, `cli`, `common` ni en los eventos.
