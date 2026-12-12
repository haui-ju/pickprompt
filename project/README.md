# project

Código de pickprompt (ver [ROADMAP.md](../docs/ROADMAP.md)).

| Ruta | Contenido |
| --- | --- |
| `cli/` | Binario `pickprompt`: `serve`, `poll`, `reply`, `stats` e `init` |
| `server/` | Servidor local (Hono) con módulos de controlador y servicio |
| `common/` | Lo que usan dos o más paquetes: esquemas, tipos y códigos |
| `ui/` | UI del navegador, con sus componentes y variables de diseño (ver [DESIGN.md](../docs/DESIGN.md)); `gallery/` muestra todos los componentes |
| `skills/pickprompt/` | Skill distribuible `/pickprompt`: `init`, `live` y `stop` |
| `examples/` | App y pruebas de navegador locales; no se versiona |

```bash
pnpm install
pnpm build
pnpm test
pnpm typecheck
pnpm lint
pnpm format
```
