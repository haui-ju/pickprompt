# Proposal

## Why

Falta poder instalar pickprompt pidiéndoselo a Claude con una sola frase, y cerrar la fase 0 con el veredicto de todos sus riesgos para decidir si se pasa a la fase 1. Ver `docs/ROADMAP.md`, fase 0, change 3.

## What Changes

- Instrucciones de instalación para agentes en `INSTALL.md`, enlazado desde `README.md`: con el prompt "Instala pickprompt desde github.com/haui-ju/pickprompt en este proyecto y déjalo listo", Claude instala la skill, instala el paquete, ejecuta `init` y explica cómo arrancar (F0.9).
- `README.md` y `docs/SOLUTIONS.md` se ponen al día con la instalación y los comandos reales.
- `docs/PHASE0-FINDINGS.md` se consolida: veredicto y evidencia de R1 a R9, latencia medida y decisión de continuar (F0.12).

La validación se hace solo en la app Next de prueba (`temp-pruebas-pickpropmt`). Rupert y un segundo proyecto quedan aplazados.

Fuera de alcance: código nuevo en `project/`, otros frameworks o gestores de paquetes, desinstalación y edición de código desde el navegador.

## Capabilities

### New Capabilities

### Modified Capabilities
- `project-install`: se añade la instalación por prompt.

## Impact

- Solo documentación: `INSTALL.md`, `README.md`, `docs/SOLUTIONS.md` y `docs/PHASE0-FINDINGS.md`.
- La prueba exige que el usuario haga commit y push, y que devuelva la app de prueba a su estado sin pickprompt.
