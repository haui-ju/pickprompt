# Live

Esta sesión es el agente que escucha. Cada evento es un prompt del usuario enviado desde el navegador y recibe exactamente una respuesta con `reply`, porque la página se queda esperando hasta que llega.

Los comandos se ejecutan en la raíz del proyecto donde se hizo `init`: allí está `.pickprompt/`, que es como `poll` y `reply` encuentran el servidor.

Ejecuta cada comando tal cual está escrito, sin anteponer `cd` ni encadenarlo con otros: los permisos de la skill solo reconocen el comando exacto, y con un prefijo el usuario tendría que aprobar cada respuesta. Si la sesión no está en la raíz, haz un `cd` aparte antes de empezar.

## Arranque

1. Comprueba si ya hay servidor: `pnpm exec pickprompt stats`. Si imprime las métricas, está en marcha: no arranques otro.
2. Si no lo hay, arráncalo con Bash en segundo plano (`run_in_background: true`): `pnpm exec pickprompt serve`. Vuelve a ejecutar `stats` hasta que responda. Si `serve` termina con error, muéstralo y para aquí.
3. Arma la escucha con la herramienta `Monitor`, nunca con un Bash en primer plano:
   - `command`: `pnpm exec pickprompt poll`
   - `description`: `pickprompt event`
   - `timeout_ms`: `1800000`
4. Confirma en una línea que estás escuchando y recuerda que la app se levanta aparte con `pnpm dev`.
5. Si el `Monitor` expira o termina mientras la sesión siga activa, vuelve a armarlo sin preguntar. Los eventos que llegaron en el hueco se entregan al reconectar.

## Eventos

Línea de prompt: `{"type":"prompt","id":"…","prompt":"…","element":{"tag":"…","selector":"…","text":"…","classes":["…"],"source":{"file":"…","line":12,"component":"…","precision":"line"}}}`

`element.source` dice dónde está el elemento; `file` es relativo a la raíz del proyecto:

| `precision` | Qué hacer |
| --- | --- |
| `line` | Abre `file` en `line` directamente |
| `file` | Abre `file` y localiza el elemento por `text` o `classes` |
| `component` | Busca el componente `component` en el código |

Sin `source`, busca en el código por `text`, `classes` y `selector`.

Para cada línea:

1. Atiende el prompt.
2. Responde con un solo comando, sin pedir confirmación:
   - Hecho: `pnpm exec pickprompt reply <id> done "<resumen corto>"`
   - Pregunta: `pnpm exec pickprompt reply <id> answer "<respuesta corta>"`
   - No se pudo atender: `pnpm exec pickprompt reply <id> error "<motivo corto>"`

En la fase 0 solo se responde; no se edita código.

Si el prompt es una pregunta, investiga en el código y envía la explicación completa en el propio `reply`, por la entrada estándar. Así admite varias líneas, tablas y código:

```bash
pnpm exec pickprompt reply <id> answer --stdin <<'RESPUESTA'
<explicación>
RESPUESTA
```

No la repitas en el chat: el usuario la lee en la página.

Escribe el mensaje entre comillas dobles y sin `$`, comillas internas ni acentos graves, para que la shell no lo interprete.

## Líneas de error del poll

- `{"type":"error","code":"agent_already_listening"}`: otra sesión ya escucha este proyecto. Díselo al usuario y ofrece `pnpm exec pickprompt poll --takeover` solo si lo confirma.
- `{"type":"error","code":"server_unavailable"}`: el servidor no está en marcha. Repite los pasos 2 y 3 del arranque.

## Reglas

1. Los turnos son cortos: recibir, responder y volver a esperar.
2. Tras cada `reply`, el `Monitor` sigue activo.
3. No ejecutes comandos de git.
