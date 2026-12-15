# Proposal

## Why

Es el change 1 de 4 de la limpieza de código (`phase1-clean-backend`, `phase1-ui-lib`, `phase1-ui-components`, `phase1-ui-stores`). Cubre `common`, `cli` y `server`, que ya están ordenados por tema pero no cumplen del todo las reglas de `.claude/rules/code-quality.md`, y ninguna herramienta las revisa: "un símbolo principal por archivo", "sin logs", "carpetas por responsabilidad", "cada subpath de `exports` tiene un consumidor". Sin una comprobación automática, el orden se pierde en el siguiente change.

Auditoría de lo que hay hoy (solo lectura):

- No hay comentarios, `TODO` ni `any`. `server` y `common` no escriben nada en consola.
- Los 13 `console.*` del código están en `cli`: salida para el usuario, no depuración. Cuatro funciones los traen como valor por defecto de un parámetro (`out = console.log`) y `commands/serve.ts` los llama directo.
- Ningún export de valor se queda sin consumidor. 21 exports solo se usan dentro de su propio archivo (por ejemplo `DEFAULT_PORT`, `ServerOptions`, `themePath`) y dos subpaths de `exports` no los importa nadie: `@pickprompt/common/logSchema` y `@pickprompt/server/configSchema`.
- 21 archivos exportan más de un valor, pero casi siempre son un solo tema con sus constantes y su tipo (`pickSchema.ts`: schema, `PickRequest` y `MIN/MAX_PICKS`; `HistoryEntry.ts`: un schema y sus estados). Solo en 6 hay más de un símbolo principal, es decir, más de una función o schema: `attachmentSchema.ts`, `parseTemplate.ts`, `formatStamp.ts`, `shortcutsSchema.ts`, `commands/activity/activity.ts` y `historyOptionsSchema.ts`.
- Los archivos sueltos junto a carpetas son solo los de `cli/src/commands/` (`reply.ts`, `serve.ts`, `serveWarnings.ts`, `stats.ts`). Los demás (`check.ts`, `createTemplates.ts`, `*.controller/service.ts`) son las entradas de su módulo, como pide la regla.
- Las dependencias de `cli/package.json` que repiten las de `server` no sobran: `tsup` empaqueta `server` y `common` dentro del binario y deja `ws`, `hono`, `zod`, `yaml`, `marked` y `launch-editor` como externas. Se verifica y se deja constancia en `design.md`.

## What Changes

- Decisión sobre "un símbolo por archivo" en esquemas: un archivo por tema con un símbolo principal, más su tipo derivado (`z.infer`) y las constantes propias que nadie más use. Se separa lo que tiene otra vida: lo que usan otros módulos con otro propósito, o un segundo schema.
- Partir los 6 archivos con más de un símbolo principal. Los que son un solo tema (`pickSchema.ts`, `HistoryEntry.ts`, `historyView.ts`, `AnswerBlock.ts`, `logLimits.ts`) ya cumplen y se quedan como están.
- Quitar el `export` de lo que solo se usa en su archivo y retirar de `exports` los dos subpaths sin consumidor.
- Los `console.*` quedan solo en `cli/src/index.ts`, que es la raíz de composición. `serve`, `history`, `historyClear` y `poll` reciben `out` y `warn` por parámetro, sin valor por defecto.
- Agrupar `cli/src/commands/` por comando: `serve/` (con `serveWarnings.ts`), `stats/` y `reply/`, como ya están `poll/`, `history/` y `activity/`.
- Añadir una prueba de arquitectura en Vitest que haga cumplir las reglas anteriores.

Sin cambios de comportamiento: no cambia ningún mensaje, ruta HTTP, formato de archivo ni contrato de `common`.

## Capabilities

### New Capabilities
- `code-architecture`: las reglas de estructura del código de `common`, `server` y `cli` (sin comentarios ni logs, un símbolo por archivo, límites entre paquetes y `exports` mínimos) y la prueba que las hace cumplir.

### Modified Capabilities

Ninguna: no cambia ningún requisito de comportamiento existente.

## Impact

- `common/` (`src/events/`, `package.json`), `server/` (`src/shortcuts/`, `src/templates/`, `src/history/`, `package.json` y los 19 exports que se vuelven privados) y `cli/` (`src/index.ts`, `src/commands/`).
- Nuevo paquete de pruebas `project/architecture/` y reglas nuevas en `.oxlintrc.json` (ver `design.md`).
- `docs/` y `.claude/rules/code-quality.md`: el criterio de esquemas queda escrito en la sección 3.
- Fuera de alcance: `ui` (changes 2 a 4), el contenido de `docs/FEATURES.md` (no hay IDs: es deuda técnica, como `phase1-code-cleanup`), y cualquier cambio de comportamiento o de dependencias de terceros.
