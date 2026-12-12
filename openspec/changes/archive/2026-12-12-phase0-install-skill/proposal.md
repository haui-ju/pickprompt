# Proposal

## Why

El change 2 no se puede probar en una app real sin instalar pickprompt a mano (enlazar el CLI, copiar la skill, editar el layout y `.gitignore`). Se automatiza esa instalación desde GitHub para poder probarlo ahora. Ver `docs/ROADMAP.md`, fase 0, change 2b.

## What Changes

- El repositorio se vuelve instalable con `pnpm add -D github:haui-ju/pickprompt`: un `package.json` en la raíz que compila y expone el binario `pickprompt` y el overlay (F0.8).
- Comando `pickprompt init`: inserta en el layout de Next la línea fija del overlay, solo para desarrollo, y añade `.pickprompt/` a `.gitignore` (F0.8).
- La skill `pickprompt` pasa a tener subcomandos, con una tabla en `SKILL.md` y un archivo de referencia por flujo: `/pickprompt` muestra los subcomandos, `init` instala y prepara el proyecto, `live` levanta el servidor y escucha, y `stop` apaga. Se redacta con skill-creator (F0.13).
- La skill distribuible vive en `project/skills/pickprompt/`, separada de las skills de desarrollo de este repo (`.claude/skills/`), y usa `pnpm exec pickprompt` (F0.13).

Fuera de alcance: `remove` y `check`, otros frameworks distintos de Next con App Router, otros gestores distintos de pnpm, instalación por prompt (F0.9, change 3) y publicación en npm.

## Capabilities

### New Capabilities
- `project-install`: instalación del paquete desde GitHub y preparación del proyecto con `pickprompt init`.
- `install-skill`: skill `pickprompt` distribuible con `npx skills add`, con sus subcomandos.

### Modified Capabilities
- `claude-skill`: la escucha arranca con `/pickprompt live` y se preautorizan también `serve` y `stats`.

## Impact

- `package.json` nuevo en la raíz; `project/skills/pickprompt`; `project/skill/` desaparece.
- Comando nuevo en `project/cli`.
- Repositorio público: instalar no requiere credenciales.
- Cada prueba de instalación necesita que el usuario haga commit y push.
