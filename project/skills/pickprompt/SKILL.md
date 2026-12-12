---
name: pickprompt
description: >-
  pickprompt, el picker visual solo para desarrollo: instala pickprompt en un proyecto Next, pone la sesión
  a escuchar los prompts que llegan desde el navegador y detiene la escucha. Usar cuando el usuario
  escriba /pickprompt, /pickprompt init o /pickprompt stop.
argument-hint: '[init|stop]'
allowed-tools: Bash(pnpm exec pickprompt poll*), Bash(pnpm exec pickprompt reply*)
disable-model-invocation: true
---

# pickprompt

El usuario elige un elemento en el navegador, escribe qué quiere y el prompt llega a esta sesión.

Argumento recibido: `$ARGUMENTS`

## Subcomandos

| Subcomando | Qué hace | Instrucciones |
| --- | --- | --- |
| `/pickprompt` | Escucha los prompts del navegador y responde cada uno | [references/listen.md](references/listen.md) |
| `/pickprompt init` | Instala pickprompt y prepara el proyecto | [references/init.md](references/init.md) |
| `/pickprompt stop` | Deja de escuchar | Detén el `Monitor` de pickprompt y confírmalo en una línea |

Lee solo el archivo del subcomando pedido. Sin argumento, lee `references/listen.md`.

Con cualquier otro argumento, muestra la tabla de subcomandos y no ejecutes ningún comando: el usuario probablemente se equivocó al escribir.
