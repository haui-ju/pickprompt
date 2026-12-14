# Proposal

## Why

Para señalar un fotograma concreto de algo que se mueve hay que poder congelarlo. Implementa F4.3.

## What Changes

- Botón del dock «Pausar animaciones» / «Reanudar animaciones» (iconos pausa/play, `on` mientras está pausado).
- Al pausar se congelan las animaciones y transiciones CSS de la página, incluidas las que ya corren y las que empiecen después.
- Un toast breve confirma «Animaciones en pausa» / «Animaciones reanudadas» y se cierra solo.
- La lógica y el toast viven en el bundle `pause` (bajo demanda); en el panel solo quedan el botón y el estado.

## Capabilities

### New Capabilities
- `animation-pause`

## Impact

- `ui` (bundle `pause`, dock, `dockStore`), `server` (ruta del bundle), pruebas, `docs/`.
