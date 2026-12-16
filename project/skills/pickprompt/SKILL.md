---
name: pickprompt
description: >-
  pickprompt, el picker visual solo para desarrollo: instala pickprompt en una app web, levanta el
  servidor y escucha los prompts que llegan desde el navegador, consulta su historial, lo apaga y lo
  desinstala. Usar cuando el usuario escriba /pickprompt, /pickprompt init, /pickprompt live,
  /pickprompt history, /pickprompt stop o /pickprompt remove.
argument-hint: '[init|live|history|stop|remove]'
allowed-tools: Bash(npx --no-install pickprompt serve), Bash(npx --no-install pickprompt stats), Bash(npx --no-install pickprompt poll*), Bash(npx --no-install pickprompt reply*), Bash(npx --no-install pickprompt history*)
disable-model-invocation: true
hooks:
  PreToolUse:
    - matcher: 'Read|Grep|Glob|Edit|Write|Bash|Agent|Task'
      hooks:
        - type: command
          command: npx --no-install pickprompt activity
          async: true
  PermissionRequest:
    - hooks:
        - type: command
          command: npx --no-install pickprompt activity
          async: true
  Notification:
    - matcher: 'permission_prompt'
      hooks:
        - type: command
          command: npx --no-install pickprompt activity
          async: true
---

# pickprompt

El usuario elige un elemento en el navegador, pide un cambio o hace una pregunta, y el prompt llega a esta sesión.

Argumento recibido: `$ARGUMENTS`

## Subcomandos

| Subcomando | Qué hace | Instrucciones |
| --- | --- | --- |
| `/pickprompt init` | Instala pickprompt y prepara el proyecto (una sola vez) | [references/init.md](references/init.md) |
| `/pickprompt live` | Levanta el servidor y escucha los prompts del navegador | [references/live.md](references/live.md) |
| `/pickprompt history` | Busca o limpia el historial de pedidos | [references/history.md](references/history.md) |
| `/pickprompt stop` | Deja de escuchar y apaga lo que levantó `live` | [references/stop.md](references/stop.md) |
| `/pickprompt remove` | Quita pickprompt del proyecto | [references/remove.md](references/remove.md) |

Con un subcomando, lee solo su archivo.

Sin argumento, o con cualquier otro, responde solo con las columnas "Subcomando" y "Qué hace" de la tabla, y di por cuál empezar: `init` si el proyecto aún no tiene `pickprompt` en su `package.json`, `live` si ya lo tiene. No ejecutes ningún comando: el usuario está mirando qué puede hacer.
