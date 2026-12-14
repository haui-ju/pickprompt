# project

Código de pickprompt (ver [ROADMAP.md](../docs/ROADMAP.md)).

| Ruta | Contenido |
| --- | --- |
| `cli/` | Binario `pickprompt`: `serve`, `poll`, `reply`, `stats` e `init` |
| `server/` | Servidor local (Hono) con módulos de controlador y servicio; `element-source/` traduce a archivo y línea, `answer/` convierte respuestas en bloques y `editor/` abre archivos |
| `common/` | Lo que usan dos o más paquetes: esquemas, tipos y códigos |
| `ui/` | UI del navegador, con sus componentes y variables de diseño (ver [DESIGN.md](../docs/DESIGN.md)); `gallery/` muestra todos los componentes; `element-source/` averigua quién pintó cada elemento |
| `skills/pickprompt/` | Skill distribuible `/pickprompt`: `init`, `live` y `stop` |
| `examples/app/` | App Next.js de desarrollo y pruebas de interfaz |
| `examples/more/` | Pruebas de otros frameworks y de contrato; no se versiona |

```bash
pnpm install
pnpm dev
pnpm build
pnpm test
pnpm typecheck
pnpm lint
pnpm format
```

## Desarrollo

`pnpm dev` compila los paquetes y levanta, en paralelo:

| Proceso | Qué hace | Dirección |
| --- | --- | --- |
| `ui dev` | Recompila el overlay al guardar | — |
| `dev:server` | `pickprompt serve` con puerto propio | `http://localhost:4310` |
| `dev:web` | App Next.js con el overlay cargado solo en desarrollo | `http://localhost:3100` |
| `dev:agent` | Agente simulado: responde "hecho", "respuesta" o "error" tras 2,5 s | — |

Al guardar en `ui/` se recompila; recarga la página para verlo. Los cambios en `server/` o `cli/` piden reiniciar `pnpm dev`. Las pruebas de interfaz (`pnpm --filter @pickprompt/example-app test`) usan ese entorno si ya está levantado o lo levantan solas.
