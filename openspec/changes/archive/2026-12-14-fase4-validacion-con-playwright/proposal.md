## Why

Recorrer el panel completo en un navegador real (Playwright sobre la app de pruebas) destapó fallos de comportamiento en área, avisos de progreso, bloqueo de eventos y tooltips. Este change los corrige y deja pruebas que los cubren (criterio de salida de la fase 4).

## What Changes

- La marca del área dibujada solo existe mientras se dibuja o se redacta el pedido; desaparece al enviar o con Esc.
- La tarjeta de progreso («Claude está trabajando…», «Tardó…») sale junto al elemento o área, no arriba a la izquierda (solo los toasts van allí).
- Los modos Pick y Área bloquean también clics, menú contextual y hover de la página.
- El tooltip con rutas largas sale abajo, más ancho, con scroll fino y no se cierra al mover el ratón hacia él.
- Pick no aparece activo cuando el modo es Área; el botón de la bandeja de adjuntos sigue el orden de la maqueta (adjuntar, captura, logs, markdown, enviar).
- Un toast nuevo reemplaza al anterior.
- Esc no deja foco ni tooltip atascados.

## Capabilities

### New Capabilities
- `panel-validation`: comportamiento verificado del panel en el navegador (marcas, tarjetas, bloqueo, tooltips, avisos).

### Modified Capabilities

## Impact

`ui/src/app` (ElementCard, ElementMark, Dock, Composer, stores), `ui/src/pick`, `ui/src/selection`, `ui/src/components/Tooltip`, `ui/src/mount/showToast.tsx`. Sin cambios de protocolo ni de servidor.
