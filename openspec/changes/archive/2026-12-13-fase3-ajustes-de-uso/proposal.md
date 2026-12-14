# Proposal

## Why

Probando el multi-pick en el playground salieron problemas de uso: el origen de los picks múltiples no mostraba archivo, los elementos deshabilitados no se podían elegir, la lista no tenía dónde escribir el mensaje a la vista, faltaba un tipo único para todos y el botón minimizado no respetaba el tema ni la barra arrancaba extendida. Implementa F3.15, F1.32 y ajusta F1.3.

## What Changes

- Los picks múltiples reciben el archivo y la línea al resolverse (antes solo el pick simple).
- Con Pick activo se eligen elementos deshabilitados y con `pointer-events: none` (F1.32).
- Lista de picks: tooltip del origen a la izquierda del panel y solo sobre el texto; mensaje y tipo comunes al pie, con el foco en el mensaje (F3.14, F3.15).
- Interruptor de tipo único o por elemento; vale el tipo más repetido y a igualdad el primero (F3.15).
- La barra arranca extendida; solo si se minimiza queda el botón, que respeta el tema (F1.3).

## Capabilities

### Modified Capabilities
- `loader`, `multi-pick`, `pick-ui`.

## Impact

- `ui` (loader, pick, lista, almacén de borradores, tooltip), pruebas E2E, `docs/`.
