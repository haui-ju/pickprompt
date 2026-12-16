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

- `dev-environment` y `overlay-roundtrip`: presupuesto y e2e en CI.

## Impact

Pruebas, `.github/workflows/` y los arreglos que pidan los e2e.

## Por decidir antes de las specs

- El CI (GitHub Actions) solo se comprueba cuando tú subas los cambios; git lo manejas tú.
- `examples/more/` está fuera de git según F5.12: hay que decidir qué e2e corren en CI.
