# project

Código de pickprompt (ver [ROADMAP.md](../docs/ROADMAP.md)).

| Ruta | Contenido |
| --- | --- |
| `cli/` | Binario `pickprompt`: `serve`, `poll`, `reply`, `stats` e `init` |
| `server/` | Servidor local, cola de eventos y sesión |
| `overlay/` | UI del navegador: Pick, envío del prompt y respuesta sobre el elemento |
| `skills/pickprompt/` | Skill distribuible `/pickprompt`: `init`, `live` y `stop` |
| `examples/` | App y pruebas de navegador locales; no se versiona |

```bash
pnpm install
pnpm build
pnpm test
pnpm typecheck
```
