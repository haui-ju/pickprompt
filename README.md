<p align="center">
  <img src="docs/design/logo.svg" alt="Logo de pickprompt" width="112" />
</p>

<h1 align="center">pickprompt</h1>

Picker visual para desarrollo: eliges un elemento de la página, escribes qué cambiar y el prompt llega a tu sesión de Claude Code, que edita el código y responde. La respuesta se muestra en la propia página. Todo ocurre en `localhost`, sin telemetría.

Estado: fase 0. El ciclo navegador, Claude y respuesta en la página funciona; en esta fase Claude solo responde, todavía no edita el código.

## Instalación

En Claude Code, dentro de tu proyecto:

> Instala pickprompt desde github.com/haui-ju/pickprompt en este proyecto y déjalo listo.

Los requisitos, la instalación a mano y **los pasos que debe seguir un agente** están en [INSTALL.md](INSTALL.md).

## Uso

| Comando en Claude Code | Qué hace |
| --- | --- |
| `/pickprompt` | Muestra los subcomandos |
| `/pickprompt init` | Instala pickprompt y prepara el proyecto, una sola vez |
| `/pickprompt live` | Levanta el servidor y escucha los prompts del navegador |
| `/pickprompt stop` | Deja de escuchar y apaga lo que levantó `live` |
| `/pickprompt remove` | Quita pickprompt del proyecto |

La app se levanta aparte con `pnpm dev`. Después: doble clic en el botón (o `Alt + P`), clic en un elemento, escribir y Enviar.

## Estructura

| Carpeta | Contenido |
| --- | --- |
| [`docs/`](docs/) | Documentación de diseño y planificación |
| [`project/`](project/) | Código: `cli`, `server`, `ui`, `common` y la skill distribuible en `skills/` |
| `openspec/` | Specs y changes de OpenSpec |
| `.claude/` | Skills de Claude Code para desarrollar este repo |

## Documentación

| Documento | Contenido |
| --- | --- |
| [SOLUTIONS.md](docs/SOLUTIONS.md) | Problemas que resuelve, rendimiento, estructura, stack, instalación y fases |
| [ROADMAP.md](docs/ROADMAP.md) | Fases, objetivos, criterios de salida y changes de OpenSpec sugeridos |
| [FEATURES.md](docs/FEATURES.md) | Todas las características, numeradas por fase y MVP |
| [DESIGN.md](docs/DESIGN.md) | Colores, tipografía, componentes y estados del panel |
| [BENCHMARK.md](docs/BENCHMARK.md) | Soluciones similares, lo bueno y lo malo, y qué tomar |

## Licencia

MIT
