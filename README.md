# pickprompt

Picker visual para desarrollo: eliges un elemento de la página, escribes qué cambiar y el prompt llega a tu sesión de Claude Code, que edita el código y responde. La respuesta se muestra en la propia página. Todo ocurre en `localhost`, sin telemetría.

Estado: planificación. La fase 0 valida la comunicación con Claude antes de construir el resto.

## Estructura

| Carpeta | Contenido |
| --- | --- |
| [`docs/`](docs/) | Documentación de diseño y planificación |
| [`project/`](project/) | Código: paquetes, skill y app de ejemplo |
| `openspec/` | Specs y changes de OpenSpec |
| `.claude/` | Skills de Claude Code del proyecto |

## Documentación

| Documento | Contenido |
| --- | --- |
| [SOLUTIONS.md](docs/SOLUTIONS.md) | Problemas que resuelve, rendimiento, estructura, stack, instalación y fases |
| [ROADMAP.md](docs/ROADMAP.md) | Fases, objetivos, criterios de salida y changes de OpenSpec sugeridos |
| [FEATURES.md](docs/FEATURES.md) | Todas las características, numeradas por fase y MVP |
| [BENCHMARK.md](docs/BENCHMARK.md) | Soluciones similares, lo bueno y lo malo, y qué tomar |

## Licencia

MIT
