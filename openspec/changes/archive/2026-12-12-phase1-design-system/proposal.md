# Proposal

## Why

La maqueta está aprobada, pero el panel real sigue con el aspecto mínimo de la fase 0 y estilos escritos a mano en un solo texto. Antes de construir el resto de la fase 1 hace falta el sistema de diseño sobre el que se montará. Implementa F1.27 (fase 1, change 2b).

## What Changes

- `docs/DESIGN.md`: colores de los dos temas, degradado, tipografía, espaciado, radios, sombras, movimiento, iconos, logo y estados, tomados de `docs/design/mockup.html`.
- Variables de diseño y componentes reutilizables en `project/ui`: botón, botón de icono con tooltip, campo, panel, aviso e iconos.
- El panel actual pasa a usar esos componentes, con el logo y el tema que sigue al sistema.
- El campo para escribir al agente crece con el texto hasta un máximo, envía con `Enter` y salta de línea con `Shift + Enter` (parte de F1.7).

Fuera de alcance: barra central movible, botón de reposo, resaltado al pasar el cursor y atajos (change 6); botón y configuración de tema (F1.28, change 4); respuesta por bloques (change 3b); historial, plantillas y multi-pick.

## Capabilities

### New Capabilities

### Modified Capabilities
- `overlay-roundtrip`: campo de varias líneas y tema según el sistema.

## Impact

- `project/ui` y `docs/`. Sin dependencias nuevas.
- El overlay pesa unos 9 KB gzip y no debe pasar de 15 KB.
