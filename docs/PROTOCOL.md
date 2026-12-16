# Protocolo para agentes

Cualquier agente puede atender los pedidos de pickprompt. Claude Code es el principal y lo hace con la skill `/pickprompt`.

Todos los comandos se ejecutan en la carpeta que tiene `.pickprompt/`, con `pickprompt serve` en marcha.

## Escuchar: `pickprompt poll`

Imprime una línea JSON por pedido y sigue escuchando. El siguiente no llega hasta que respondes el anterior.

```json
{"type":"prompt","id":"…","prompt":"…","template":"standard","rules":"…","page":"/","element":{"tag":"button","selector":"#save","source":{"file":"src/App.tsx","line":4,"precision":"line"}}}
```

El evento puede traer `replyTo`, `rerunOf`, `position`, `picks`, `logs`, `attachments` y `model`. Su significado está en `project/skills/pickprompt/references/live.md`.

Errores: `{"type":"error","code":"agent_already_listening"}` (usa `--takeover` para reemplazar al oyente) y `{"type":"error","code":"server_unavailable"}`.

## Responder: `pickprompt reply`

```bash
pickprompt reply <id> done "qué cambiaste"
```

Estados: `done`, `answer`, `question` y `error`. Con `--stdin` el mensaje se lee de la entrada estándar.

## Modo puente: `pickprompt bridge`

Para agentes que no vigilan un proceso continuo:

```bash
pickprompt bridge -- codex exec -
pickprompt bridge -- ./mi-agente.sh
```

Por cada pedido ejecuta el comando en la carpeta actual, sin intérprete de órdenes, y le pasa por la entrada estándar las reglas, cómo responder y el evento en JSON. Su salida estándar es la respuesta; si termina con un código distinto de cero, el pedido queda en `error`.

## Piezas como librería

| Importación | Dónde | Qué da |
| --- | --- | --- |
| `pickprompt/primitives` | Navegador | `primitives.describeElement`, `primitives.buildSelector`, `primitives.collectFrames` |
| `pickprompt/source` | Node | `locateSource(raíz, marcos, origen)`: archivo y línea |
