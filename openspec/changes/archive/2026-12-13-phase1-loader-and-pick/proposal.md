# Proposal

## Why

El panel se descarga entero en cada carga de página, vive fijo en una esquina, no resalta lo que hay bajo el puntero y la caja de texto queda lejos del elemento. Falta la interfaz de la maqueta aprobada. Implementa F1.3–F1.7 y F1.10–F1.12 (fase 1, change 6) y adelanta F2.8 y F2.9. Cierra el MVP 1.

## What Changes

- `/overlay.js` pasa a ser un cargador de 1,6 KB como máximo que muestra un botón pequeño; el panel se descarga como `/app.js` al activarlo. La línea insertada en la app no cambia.
- Botón de reposo arrastrable: doble clic, o `Alt + P`, abre la barra con Pick activo.
- Barra central abajo: Pick, estado de Claude, cola, tema y minimizar. Se arrastra y recuerda su posición (F2.8, F2.9).
- Con Pick activo, el elemento bajo el puntero se resalta con su etiqueta y componente.
- La caja de texto aparece junto al elemento elegido; el avance y el resultado, también, con el brillo de carga mientras Claude trabaja.
- Atajos en `.pickprompt/shortcuts.yaml`.
- Comprobación de que no hay telemetría ni mensajes en la consola.

Fuera de alcance: multi-pick e historial y sus botones; diálogo de atajos; plantillas y tipos propios.

## Capabilities

### New Capabilities
- `loader`: carga bajo demanda, botón de reposo y atajos.
- `pick-ui`: barra, resaltado y cajas junto al elemento.

### Modified Capabilities
- `overlay-roundtrip`: límites de peso.
- `event-server`: entrega del cargador y del panel.

## Impact

- `ui`, `server`, `common`, `cli`, `docs/`. Sin dependencias nuevas.
- El panel pesa 18,7 KB gzip; el límite pasa de 20 a 25 KB, además del cargador de 1,6 KB.
- F1.6 cambia: en reposo queda un solo oyente de teclado para `Alt + P`.
