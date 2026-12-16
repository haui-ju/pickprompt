## Why

Los límites de peso tienen prueba pero nada corre en CI, no se miden el reposo ni los 60 fps en conjunto, y en `examples/app` fallan dos e2e: `playground.spec.ts:57` (1 px, a ratos) y `:120` (tarjeta de avance).

## What Changes

- Arreglar los dos e2e y el error suelto del temporizador de `swallowNextClick` al cerrar las pruebas.
- Presupuesto en CI: cargador 1,9 KB, panel 31,3 KB, 0 ms de long task en reposo y resaltado a 60 fps.
- Completar los e2e de Pick, prompt, multi-pick, adjuntos y estados en `examples/app` y `examples/more`.

Features: F5.3, F5.4.

Orden: 4 de 6. Empieza la etapa final: con todas las funciones ya hechas.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `dev-environment`: presupuesto de rendimiento, cobertura e2e y CI.
- `pick-ui`: el texto de la tarjeta de avance se alinea con `panel-validation` (junto al elemento).

## Impact

`project/examples/app/test/`, su agente simulado y su script `dev:server` (un clon nuevo no tenía el binario enlazado), `.github/workflows/ci.yml`, `ui/src/lib/page-input/swallowNextClick.ts` y `docs/`. `project/examples/more/` está fuera de git: lo que vigila el CI vive en `examples/app`.
