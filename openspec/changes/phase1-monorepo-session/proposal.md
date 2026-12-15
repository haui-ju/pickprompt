# Proposal

## Why

Dos problemas encontrados al probar en Rupert (monorepo con MUI). El primero: en un monorepo la app no está en la raíz del repo. `init` instala bien en `apps/x`, pero la skill manda abrir la sesión "en la raíz" y escribe los permisos como `pnpm exec pickprompt …`: desde la raíz del repo pnpm responde `Command "pickprompt" not found` antes de que corra nuestro CLI. Se encontró al instalar por prompt en un monorepo real. Ajusta F1.23. El segundo: con un modal abierto los picks no responden a clics y los campos del panel no aceptan texto (F1.33).

## What Changes

- `init` detecta si la app está dentro de un workspace (`pnpm-workspace.yaml` o `workspaces` en `package.json`) y, solo en ese caso, imprime `Abre la sesión de Claude Code en <ruta relativa>`.
- La skill `init` escribe las reglas de permiso en `<app>/.claude/settings.local.json` y cierra con la carpeta real donde abrir la sesión.
- `live`, `stop` y `history` empiezan comprobando que la carpeta actual tenga `.pickprompt/`; si no, la buscan hacia abajo, dicen dónde está y piden abrir la sesión allí. Sustituye el "haz un `cd` aparte" de `live`.
- `INSTALL.md` añade una línea sobre monorepos.

- Con un modal abierto en la app (por ejemplo MUI Dialog), el panel sigue siendo usable: clics en picks y escritura en los campos. Implementa F1.33. No era un problema de `z-index` (el panel ya usa el máximo, 2147483647): la trampa de foco de MUI devuelve el foco al modal cada 50 ms y lo que queda fuera del modal se marca como oculto.

Fuera de alcance: el permiso de build de pnpm (F5.6), `skills-lock.json` (es del CLI `skills`) y la detección por framework (F5.8).

## Capabilities

### New Capabilities
- `host-modal-layering`: el panel convive con modales de la app.

### Modified Capabilities
- `project-install`: `init` avisa en qué carpeta abrir la sesión cuando la app está en un monorepo.
- `claude-skill`: `init`, `live`, `stop` y `history` funcionan con la sesión abierta en la app de un monorepo.

## Impact

- `ui` (`app/modal/dockInModal.ts`, `main.ts`), `cli` (`init/findWorkspaceRoot.ts`, `init/init.ts`, `index.ts`), `skills/pickprompt/references/` (`init`, `live`, `stop`, `history`), `INSTALL.md`, `docs/FEATURES.md` y pruebas del CLI.
