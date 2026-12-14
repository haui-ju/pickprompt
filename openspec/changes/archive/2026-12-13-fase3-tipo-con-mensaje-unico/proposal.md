# Proposal

## Why

Con un único mensaje y un tipo por elemento, la skill decía que cada pick traía su `prompt` y que el de arriba era un resumen, y la lista no permitía elegir la posición de un Insertar. Implementa F3.18.

## What Changes

- `live.md` explica el caso: mensaje único en `prompt`, tipo y posición en cada pick.
- La lista muestra el selector de posición en los picks de tipo Insertar.
- Pruebas de servidor y de interfaz del caso. Límite del panel a 29 KB por decisión del usuario.

## Capabilities

### Modified Capabilities
- `multi-pick`

## Impact

- `ui` (lista y selector de posición), `skills` (`live.md`), docs y specs.
