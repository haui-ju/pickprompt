# Proposal

## Why

Para dar feedback de espaciado entre elementos no basta señalar un solo elemento. Implementa F4.2: un rectángulo arrastrable que lleva sus medidas y los elementos que cruza.

## What Changes

- Botón «Área» en el dock: al activarlo, arrastrar dibuja un rectángulo con sus medidas; al soltar abre el compositor.
- El evento trae `element.selection = { kind: "area", width, height, elements }`, con los selectores de hasta 10 elementos que el rectángulo cruza; `element` es el contenedor más pequeño que lo envuelve.
- El rectángulo queda marcado con borde punteado y las medidas; el compositor muestra la etiqueta `área 320×120`.
- Todo el código de dibujo y lectura vive en el bundle `selection` (descarga bajo demanda); el panel solo sabe de botón, marca y etiqueta.
- La selección de texto pasa a compartir el mismo tipo de resultado (`Found`) con la de área.

## Capabilities

### New Capabilities
- `area-selection`

## Impact

- `common` (variante `area`), `ui` (bundle `selection`, dock, marca, etiqueta), `skills`, pruebas, `docs/`.
