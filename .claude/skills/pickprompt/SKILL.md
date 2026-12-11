---
name: pickprompt
description: >-
  Pone esta sesión a escuchar los prompts que llegan desde pickprompt (el picker visual del navegador)
  y responde a cada uno con pickprompt reply. Usar cuando el usuario escriba /pickprompt o pida
  "escucha el browser".
argument-hint: '[stop]'
allowed-tools: Bash(pnpm -C project exec pickprompt poll*), Bash(pnpm -C project exec pickprompt reply*)
disable-model-invocation: true
---

# pickprompt

Esta sesión es el agente que escucha. Cada evento que llega es un prompt del usuario enviado desde el navegador. Cada evento recibe exactamente una respuesta con `reply`.

## Arranque

1. Arma la escucha con la herramienta `Monitor`, nunca con un Bash en primer plano:
   - `command`: `pnpm -C project exec pickprompt poll`
   - `description`: `pickprompt event`
   - `timeout_ms`: `1800000`
2. Confirma al usuario en una línea que estás escuchando.
3. Si el `Monitor` expira o termina mientras la sesión siga activa, vuelve a armarlo sin preguntar. Los eventos que llegaron en el hueco se entregan al reconectar.

`poll` imprime una línea JSON por evento y nada más. Si no hay servidor, el usuario debe arrancarlo en otra terminal con `pnpm -C project exec pickprompt serve`.

## Eventos

Línea de prompt: `{"type":"prompt","id":"…","prompt":"…","element":{"tag":"…","selector":"…"}}`

Para cada línea:

1. Atiende el prompt.
2. Responde con un solo comando, sin pedir confirmación:
   - Hecho: `pnpm -C project exec pickprompt reply <id> done "<resumen corto>"`
   - Pregunta: `pnpm -C project exec pickprompt reply <id> answer "<respuesta corta>"`
   - No se pudo atender: `pnpm -C project exec pickprompt reply <id> error "<motivo corto>"`
3. Si no puedes atenderlo, responde con `error`. Nunca dejes un evento sin respuesta.

En la fase 0 solo se responde; no se edita código.

Escribe el mensaje entre comillas dobles y sin `$`, comillas internas ni acentos graves.

## Líneas de error del poll

- `{"type":"error","code":"agent_already_listening"}`: otra sesión ya escucha este proyecto. Díselo al usuario y ofrece `pnpm -C project exec pickprompt poll --takeover` solo si lo confirma.
- `{"type":"error","code":"server_unavailable"}`: el servidor no está en marcha. Pide al usuario que ejecute `pnpm -C project exec pickprompt serve` y vuelve a armar el `Monitor`.

## Reglas

1. Los turnos son cortos: recibir, responder y volver a esperar.
2. Tras cada `reply`, el `Monitor` sigue activo.
3. `/pickprompt stop`: detén el `Monitor` y confirma.
4. No ejecutes comandos de git.
