# pickprompt — Claude Code

Picker visual solo para desarrollo: el usuario elige un elemento en el navegador, escribe qué cambiar y el prompt llega a una sesión de Claude Code.

## Dónde está cada cosa

| Qué | Dónde |
| --- | --- |
| Plan, fases y criterios de salida | `docs/ROADMAP.md` |
| Características por fase (IDs `F{fase}.{n}`) | `docs/FEATURES.md` |
| Diseño, stack e instalación | `docs/SOLUTIONS.md` |
| Qué se toma y qué se descarta de otras herramientas | `docs/BENCHMARK.md` |
| Hallazgos de la fase 0 | `docs/PHASE0-FINDINGS.md` |
| Código | `project/` (monorepo pnpm) |
| Specs y changes | `openspec/` |

## Reglas

Las reglas de código viven en `.claude/rules/` y no se negocian:

@.claude/rules/code-quality.md

## Flujo

- Se trabaja por changes de OpenSpec; cada change cita los IDs de `docs/FEATURES.md` que implementa.
- No se agregan funciones que no estén en `docs/FEATURES.md`; primero se agregan allí.
- La maqueta `docs/design/mockup.html` manda: lo que ya está definido en ella se respeta tal cual. Si algo debe cambiar o hay una pieza que la maqueta no tiene, se pregunta al usuario antes de construirla.
- Git lo maneja el usuario: no ejecutar commits, ramas ni push.
- Idioma: código en inglés, textos para el usuario en español, nombres de archivos y carpetas en inglés.
