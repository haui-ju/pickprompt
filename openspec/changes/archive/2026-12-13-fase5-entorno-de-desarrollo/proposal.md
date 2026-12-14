# Proposal

## Why

Probar la interfaz exigía instalar pickprompt en otro proyecto y repetir el envío a una sesión de Claude. Implementa F5.12: un entorno de desarrollo dentro del monorepo para iterar rápido y para que Playwright pruebe la usabilidad.

## What Changes

- `pnpm dev` en `project/`: recompila el overlay al guardar y levanta el servidor, `examples/app` (Next.js) y un agente simulado.
- `examples/app` se versiona; `examples/more` queda fuera de git y recibe `basic` y `frameworks`.
- Las ayudas de Playwright y el agente simulado pasan a `examples/app/test/support/` y las usa también `examples/more/basic`.
- Puertos propios (4310 servidor, 3100 web) para no chocar con otros proyectos.

## Capabilities

### New Capabilities
- `dev-environment`: entorno de desarrollo y pruebas de interfaz.

## Impact

- `project/package.json`, `pnpm-workspace.yaml`, `ui/package.json` (script `dev`), `.gitignore`, `.prettierignore`, `.oxlintrc.json`, `examples/`, `docs/`.
