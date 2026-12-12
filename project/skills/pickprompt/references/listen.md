# Escuchar

Esta sesión es el agente que escucha. Cada evento es un prompt del usuario enviado desde el navegador y recibe exactamente una respuesta con `reply`, porque la página se queda esperando hasta que llega.

Los comandos se ejecutan en la raíz del proyecto donde se hizo `init`: allí está `.pickprompt/`, que es como `poll` y `reply` encuentran el servidor.

## Arranque

1. Arma la escucha con la herramienta `Monitor`, nunca con un Bash en primer plano:
   - `command`: `pnpm exec pickprompt poll`
   - `description`: `pickprompt event`
   - `timeout_ms`: `1800000`
2. Confirma al usuario en una línea que estás escuchando.
3. Si el `Monitor` expira o termina mientras la sesión siga activa, vuelve a armarlo sin preguntar. Los eventos que llegaron en el hueco se entregan al reconectar.

## Eventos

Línea de prompt: `{"type":"prompt","id":"…","prompt":"…","element":{"tag":"…","selector":"…"}}`

Para cada línea:

1. Atiende el prompt.
2. Responde con un solo comando, sin pedir confirmación:
   - Hecho: `pnpm exec pickprompt reply <id> done "<resumen corto>"`
   - Pregunta: `pnpm exec pickprompt reply <id> answer "<respuesta corta>"`
   - No se pudo atender: `pnpm exec pickprompt reply <id> error "<motivo corto>"`

En la fase 0 solo se responde; no se edita código.

Escribe el mensaje entre comillas dobles y sin `$`, comillas internas ni acentos graves, para que la shell no lo interprete.

## Líneas de error del poll

- `{"type":"error","code":"agent_already_listening"}`: otra sesión ya escucha este proyecto. Díselo al usuario y ofrece `pnpm exec pickprompt poll --takeover` solo si lo confirma.
- `{"type":"error","code":"server_unavailable"}`: el servidor no está en marcha. Pide al usuario que ejecute `pnpm exec pickprompt serve` en otra terminal y vuelve a armar el `Monitor`.

## Reglas

1. Los turnos son cortos: recibir, responder y volver a esperar.
2. Tras cada `reply`, el `Monitor` sigue activo.
3. No ejecutes comandos de git.
