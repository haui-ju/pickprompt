# Design

## Context

El código vive en `project/` (workspace pnpm) y la raíz no tiene `package.json`. Los paquetes se referencian con `workspace:*`, así que no se pueden instalar sueltos desde GitHub. El CLI compilado resuelve el overlay en `../../overlay/dist/overlay.js` relativo a `cli/dist`. El repositorio es público.

## Goals / Non-Goals

**Goals:**
- Instalar en una app Next de prueba con una orden y un subcomando y probar el change 2.

**Non-Goals:**
- Soportar npm, yarn, bun u otros frameworks; desinstalar.

## Decisions

**D1. `package.json` en la raíz como paquete instalable `pickprompt`.**
`bin` apunta a `project/cli/dist/index.js`; `files` incluye `cli/dist` y `overlay/dist`, lo que conserva la ruta relativa del overlay sin tocar código; `dependencies` declara `cac`, `ws` y `zod`; `prepare` instala el workspace de `project/` y compila. Alternativas: subcarpeta con `#path:` (falla por `workspace:*`) y versionar `dist/` (ensucia cada commit). Si `prepare` no funciona con pnpm como dependencia de git, se detiene el apply y se consulta antes de versionar `dist/`.

**D2. pnpm exige permitir el script de compilación con la clave completa.**
Comprobado con pnpm 10.34: para dependencias de git, `--allow-build=pickprompt` y `onlyBuiltDependencies: [pickprompt]` no bastan; hace falta `pickprompt@<url>#<commit>`. `/pickprompt init` ejecuta `pnpm add`, toma la clave del error y repite con `--allow-build="<clave>"`, solo si es de `pickprompt` y de `haui-ju/pickprompt`. Consecuencia: al actualizar a otro commit hay que autorizarlo de nuevo. Alternativas descartadas: permitir todos los scripts (demasiado amplio) y versionar `dist/`.

**D3. `init` en el CLI, con edición de texto mínima.**
Inserta antes de `</body>` una línea fija con `process.env.NODE_ENV === "development"` y `<script async src="http://localhost:4300/overlay.js">`. Alternativa: analizar el árbol con `magicast` o `ts-morph`; descartado en fase 0 por peso para una sola inserción. La idempotencia se comprueba buscando `/overlay.js`. El `init` por framework es de la fase 1 (F1.13).

**D7. La confirmación la hace la skill, no el CLI.**
La skill busca la app Next, muestra la raíz y el layout, pregunta y pasa la ruta a `pickprompt init <carpeta>`. El CLI no hace preguntas interactivas, porque lo ejecuta Claude y un prompt en terminal lo dejaría esperando.

**D4. Puerto fijo 4300.**
La línea no cambia entre sesiones; el puerto por proyecto es F2.14.

**D5. Separar la skill del cliente de las del repo.**
`project/skills/pickprompt/` es lo que se distribuye; `.claude/skills/` queda para desarrollar este repo (OpenSpec y skill-creator). `project/skill/SKILL.md` se mueve a la nueva carpeta y se elimina la copia `.claude/skills/pickprompt/`, para tener una sola fuente. La skill se prueba en la app de prueba, no aquí.

**D6. Una skill con subcomandos y carga progresiva.**
`SKILL.md` tiene la tabla y el enrutado; `references/init.md`, `live.md` y `stop.md` se leen solo cuando tocan. Sin argumento solo se muestra la tabla. `live` arranca `serve` como tarea en segundo plano de la sesión, así que se apaga con ella y `stop` sabe si el servidor es suyo. Alternativa: dos skills (`pickprompt` y `pickprompt-install`), descartada porque obliga a recordar dos nombres. `allowed-tools` se limita a `serve`, `stats`, `poll` y `reply`, así que `init` pide permiso antes de instalar. Se mantiene `disable-model-invocation: true`.

## Risks / Trade-offs

- [`npx skills add` puede instalar solo en `.agents/skills/`, que Claude Code no lee] → La orden documentada lleva `-a claude-code`.

- [`prepare` falla en una dependencia de git] → Es la primera tarea; se prueba antes de construir lo demás.
- [`npx skills add` lista también las skills de desarrollo de `.claude/skills`] → Se verifica, y la orden documentada usa `--skill pickprompt`.
- [Layouts que no encajan con la inserción] → `init` no escribe nada y muestra la línea.
