# Proposal

## Why

Al probar en el playground: el tooltip del origen salía lejos de su fila en la lista, faltaba un botón de enviar junto al mensaje de la lista, las tarjetas de avance cambiaban de sitio y el brillo de carga daba un salto al repetirse. Implementa F3.17.

## What Changes

- Tooltip del origen en la lista: sale pegado a la izquierda del panel (el `left: 50%` heredado lo desplazaba).
- Botón de enviar al pie de la lista, junto al mensaje; Enter envía.
- La tarjeta de avance y resultado, y el toast, siempre arriba a la izquierda.
- El brillo de carga se repite sin salto (tamaño y desplazamiento de un periodo exacto).
- El agente simulado de desarrollo tarda 2,5 s para ver las animaciones.

## Capabilities

### Modified Capabilities
- `pick-ui`

## Impact

- `ui` (tooltip, lista, tarjeta, toast, brillo), `examples/app/dev`, pruebas, `docs/`.
