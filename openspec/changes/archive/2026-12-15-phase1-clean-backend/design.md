# Design

## Context

La auditoría de `common`, `server` y `cli` está en `proposal.md` (Why). Lo que condiciona el enfoque:

- `.claude/rules/code-quality.md` ya fija las reglas; lo que falta es comprobarlas. Hoy solo `oxlint` revisa `no-nested-ternary`, `max-depth`, `no-explicit-any` y `consistent-type-imports`.
- `oxlint` 1.97 trae `no-console`, `no-restricted-imports` e `import/no-cycle`, con `overrides` por carpeta. No trae nada para "sin comentarios" ni para "un símbolo por archivo".
- TypeScript 7.0.2 no expone `createSourceFile` desde JavaScript (comprobado: `typeof ts.createSourceFile` es `undefined`), así que no sirve para leer el código desde una prueba.
- `cli` empaqueta `server` y `common` con `tsup` (`noExternal`) y deja `ws`, `hono`, `@hono/node-server`, `zod`, `marked`, `launch-editor` y `yaml` como `external`. Por eso `cli/package.json` repite esas dependencias: el binario las busca en su propio `node_modules` al ejecutarse. No hay nada que quitar.
- Las pruebas de `history`, `historyClear` y `poll` ya pasan su propia función de salida, así que quitar el `console.log` por defecto no las toca.

## Goals / Non-Goals

**Goals:**
- Que cada regla de la auditoría falle sola en cuanto alguien la rompa.
- Dejar `common`, `server` y `cli` cumpliendo esas reglas sin cambiar comportamiento.

**Non-Goals:**
- `ui` (changes 2 a 4). Las reglas de límites ya lo incluyen donde aplica, pero sus archivos no se revisan aquí.
- Reescribir módulos que ya cumplen o cambiar sus pruebas.

## Decisions

- **Dónde vive la prueba: un paquete `project/architecture/`.** La prueba lee archivos de varios paquetes, así que no cabe en ninguno. Alternativas descartadas: una carpeta `test/` en la raíz (`pnpm -r test` solo recorre los paquetes del workspace, no la raíz) y repartirla en cada paquete (repetiría la lectura de archivos y los límites no se podrían comprobar desde dentro). El paquete es privado, solo tiene la prueba y no entra en ningún bundle.
- **Qué comprueba `oxlint` y qué la prueba propia.** `no-console` y `no-restricted-imports` van en `.oxlintrc.json` con `overrides` por paquete: es una herramienta ya instalada, mantenida y sin costo. Comentarios, símbolos por archivo y exports sin consumidor no existen en `oxlint`, así que los comprueba la prueba propia.
- **Leer el código con `oxc-parser`.** Es el parser de la misma familia que `oxlint`, con `parseSync`, lista de comentarios con su posición y árbol de exports. Pesa 3,2 MB sin comprimir, pero es una dependencia de desarrollo que no entra en ningún bundle (regla 6: medido y descartado como problema). Alternativas: expresiones regulares (falla con `//` dentro de cadenas y de URLs) y la API de TypeScript (no disponible en la versión 7).
- **Las comprobaciones son funciones puras.** `architecture/src/` tiene `findComments`, `findMainSymbols` y `findUnusedExports`, que reciben el texto del código y devuelven los incumplimientos. Se prueban con cadenas, sin leer archivos (regla 5). `architecture/test/` solo reúne los archivos reales y aplica las funciones.
- **Qué cuenta como símbolo principal.** Un export de valor (función, clase, `const`) cuyo nombre no esté en `MAYUSCULAS_CON_GUION_BAJO`. Las constantes y los tipos no cuentan; `index.ts`, `*.controller.ts` y `*.service.ts` quedan fuera. Con este criterio solo 6 archivos incumplen (ver abajo). `HistoryEntry.ts`, `historyView.ts`, `AnswerBlock.ts` y `logLimits.ts` ya cumplen y no se tocan.
- **Qué comentarios se permiten.** Las directivas (`@ts-`, `oxlint-disable`) y un bloque `/** */` cuya línea siguiente sea un export de primer nivel. El resto, incluido un JSDoc dentro de un cuerpo, falla.
- **Exports con consumidor.** Para cada nombre exportado se busca la palabra completa en cualquier otro archivo de `common`, `server`, `cli`, `ui` y las pruebas de cada uno. Es una aproximación: un nombre muy común podría pasar por casualidad, pero nunca marca falsos positivos. Los 21 exports que hoy solo se usan en su archivo pierden el `export`. Los subpaths de `exports` se comprueban buscando `@pickprompt/<paquete>/<subpath>`; salen dos sin uso (`common/logSchema` y `server/configSchema`) y se retiran.
- **Salida del CLI.** `console.*` queda solo en `cli/src/index.ts`. `serve` pasa a recibir `{ out, warn }`, y `history`, `historyClear` y `poll` pierden el `= console.log` por defecto. `index.ts` les pasa `console.log` y `console.warn` en un solo sitio. Se descartó un módulo `print` global: sería un singleton que la regla 5 prohíbe y escondería la dependencia.
- **Archivos que se parten (6).** Cada nombre nuevo sigue "un símbolo, un archivo, mismo nombre":
  - `common/events/attachmentSchema.ts` saca `savedAttachmentSchema.ts`.
  - `server/templates/reader/parseTemplate.ts` saca `readBody.ts`.
  - `server/history/store/formatStamp.ts` saca `folderStamp.ts`.
  - `server/shortcuts/shortcutsSchema.ts` saca `shortcutsChangesSchema.ts` y `defaultShortcuts.ts`.
  - `cli/commands/activity/activity.ts` saca `sendActivity.ts`.
  - `cli/commands/history/historyOptionsSchema.ts` se separa en `searchOptionsSchema.ts` y `clearOptionsSchema.ts`.
- **`cli/src/commands/` por comando.** `serve.ts` y `serveWarnings.ts` pasan a `serve/`, `stats.ts` a `stats/` y `reply.ts` a `reply/`, como ya están `poll/`, `history/` y `activity/`.
- **Documentación.** `.claude/rules/code-quality.md` (sección 3) recoge el criterio de símbolo principal y la regla de logs. Se edita con la aprobación del usuario, como pide la propia regla.

## Risks / Trade-offs

- [`oxc-parser` es una dependencia nativa y podría fallar en otra plataforma] → es solo de desarrollo; si falla en la instalación limpia (tarea final), se cambia por expresiones regulares acotadas.
- [`no-restricted-imports` con rutas que dependen del paquete puede dar falsos positivos con subpaths] → se prueba con una importación prohibida y otra permitida por paquete antes de dar la regla por buena.
- [Partir archivos cambia las rutas de `exports` de `common` y `server`] → los cambios se hacen con `tsc` y `vitest` en cada paso y el CLI se vuelve a construir; los consumidores de `ui` se actualizan en el mismo paso.
- [La comprobación de exports acepta un nombre muy común] → es la dirección segura: solo deja pasar de más, nunca bloquea un export que sí se usa.
- [Activar las reglas antes de limpiar dejaría pruebas en rojo durante todo el change] → primero se escriben las comprobaciones y se prueban con cadenas; la prueba contra los archivos reales se activa en el último grupo, cuando el código ya cumple.
