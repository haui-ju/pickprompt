## Why

Las fases 2 y 3 tienen pruebas manuales pendientes, anotadas en el roadmap como «en el cierre del MVP». Conviene hacerlas una sola vez, con todo terminado y antes de publicar.

## What Changes

- Un guion de prueba manual: historial, hooks y modelo por plantilla, validación de `check`, actividad en vivo, multi-pick, adjuntos, capturas, diálogo de historial y popups.
- El usuario lo recorre; lo que falle se corrige aquí.
- Se corrigen dos fallos vistos al preparar las pruebas: una tanda respondida sin bloque `picks` solo marcaba el primer elemento, y la tarjeta de una tanda aparecía arriba a la izquierda mientras se enviaba.
- Cerrar en el roadmap las fases 2 y 3.

No añade funciones.

Features: ninguna nueva; cierra los criterios de salida de las fases 2 y 3.

Orden: 5 de 6. Después de `fase5-rendimiento-y-e2e`.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `multi-pick`: tanda respondida sin bloque de picks.
- `overlay-roundtrip`: la tarjeta acompaña al elemento desde el envío.

## Impact

`ui/src/global-store/request/`, `docs/VALIDATION.md` y las correcciones que salgan de las pruebas.
