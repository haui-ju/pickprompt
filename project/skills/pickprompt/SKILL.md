---
name: pickprompt
description: >-
  pickprompt, el picker visual solo para desarrollo: instala pickprompt en un proyecto Next, levanta el
  servidor y escucha los prompts que llegan desde el navegador, y lo apaga. Usar cuando el usuario
  escriba /pickprompt, /pickprompt init, /pickprompt live o /pickprompt stop.
argument-hint: '[init|live|stop]'
allowed-tools: Bash(pnpm exec pickprompt serve), Bash(pnpm exec pickprompt stats), Bash(pnpm exec pickprompt poll*), Bash(pnpm exec pickprompt reply*)
disable-model-invocation: true
hooks:
  PreToolUse:
    - matcher: 'Read|Grep|Glob|Edit|Write|Bash'
      hooks:
        - type: command
          command: pnpm exec pickprompt activity
          async: true
  MessageDisplay:
    - hooks:
        - type: command
          command: pnpm exec pickprompt activity
          async: true
---

# pickprompt

El usuario elige un elemento en el navegador, escribe qué quiere y el prompt llega a esta sesión.

Argumento recibido: `$ARGUMENTS`

## Subcomandos

| Subcomando | Qué hace | Instrucciones |
| --- | --- | --- |
| `/pickprompt init` | Instala pickprompt y prepara el proyecto (una sola vez) | [references/init.md](references/init.md) |
| `/pickprompt live` | Levanta el servidor y escucha los prompts del navegador | [references/live.md](references/live.md) |
| `/pickprompt stop` | Deja de escuchar y apaga lo que levantó `live` | [references/stop.md](references/stop.md) |

Con un subcomando, lee solo su archivo.

Sin argumento, o con cualquier otro, responde solo con las columnas "Subcomando" y "Qué hace" de la tabla, y di por cuál empezar: `init` si el proyecto aún no tiene `pickprompt` en su `package.json`, `live` si ya lo tiene. No ejecutes ningún comando: el usuario está mirando qué puede hacer.
