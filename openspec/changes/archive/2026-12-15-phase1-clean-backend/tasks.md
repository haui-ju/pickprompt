# Tasks

## 1. Comprobaciones de arquitectura

- [x] 1.1 Crear el paquete `project/architecture/` (privado, con Vitest y `oxc-parser` en versión exacta) y añadirlo a `pnpm-workspace.yaml`. Verificación: `pnpm -r test` lo ejecuta y `pnpm install` en limpio no falla.
- [x] 1.2 Escribir `findComments` (comentarios no permitidos) con sus pruebas sobre cadenas: línea, JSDoc de export, JSDoc dentro de una función y directiva. Verificación: las cuatro situaciones de la spec pasan o fallan como indica.
- [x] 1.3 Escribir `findMainSymbols` (más de un símbolo de valor principal) con sus pruebas: dos funciones, schema con tipo y límites, `index.ts`, controlador y servicio. Verificación: pruebas en verde.
- [x] 1.4 Escribir `findUnusedExports` y `findUnusedSubpaths` con sus pruebas. Verificación: pruebas en verde con un export usado, uno sin uso y un subpath sin consumidor.

## 2. Límites y logs con oxlint

- [x] 2.1 Añadir a `.oxlintrc.json` `no-console` con una excepción para `cli/src/index.ts` y `no-restricted-imports` con `overrides` por paquete según la spec (incluidas las rutas relativas a otro paquete). Verificación: una importación prohibida y una permitida por paquete dan error y pasan; `pnpm lint` reporta solo los `console` de la lista de la auditoría.
- [x] 2.2 Hacer que `serve` reciba `{ out, warn }`, quitar el `= console.log` de `history`, `historyClear` y `poll`, y pasar `console.log` y `console.warn` solo desde `cli/src/index.ts`. Verificación: `pnpm --filter @pickprompt/cli test` sin cambiar aserciones; `pnpm lint` sin `no-console`; `pickprompt serve`, `stats` e `init` en un proyecto de prueba imprimen lo mismo que antes.

## 3. Estructura de `common`, `server` y `cli`

- [x] 3.1 Partir los 6 archivos con más de un símbolo principal con los nombres de `design.md`, actualizando los imports y los subpaths de `exports`. Verificación: `pnpm typecheck` y las pruebas de `common`, `server` y `cli` en verde, y `ui` sigue compilando.
- [x] 3.2 Quitar el `export` de los 21 símbolos que solo se usan en su archivo y retirar `common/logSchema` y `server/configSchema` de `exports`. Verificación: `pnpm typecheck` y `pnpm build` en verde y `pickprompt` arranca desde `cli/dist`.
- [x] 3.3 Agrupar `cli/src/commands/` por comando (`serve/`, `stats/`, `reply/`) y las pruebas en las mismas carpetas. Verificación: `test/` repite las carpetas de `src/` y las pruebas pasan sin cambiar aserciones.
- [x] 3.4 Comprobar que cada dependencia de `cli`, `server` y `common` sigue haciendo falta, incluidas las repetidas del CLI por el empaquetado. Verificación: instalación limpia, `pnpm build` y `pickprompt --help` desde una copia git temporal; queda anotado en este archivo cuáles se confirmaron.

## 4. Activar las reglas y documentar

- [x] 4.1 Añadir las pruebas de `project/architecture/test/` que aplican las comprobaciones a los archivos reales de `common`, `server` y `cli`. Verificación: pasan con el código ya limpio, tardan menos de 5 s y rompen al introducir a propósito un comentario, un `console.log`, una segunda función en un archivo y un subpath sin uso.
- [x] 4.2 Actualizar `.claude/rules/code-quality.md` (sección 3: símbolo principal y constantes; sección 7 o 1: sin logs fuera de `cli/src/index.ts`; qué comprueba cada herramienta) y la tabla de `docs/ROADMAP.md`. Verificación: la regla describe el criterio de `design.md` y el roadmap lista el change.
- [x] 4.3 Pasar `pnpm build`, `typecheck`, `lint`, `format:check`, `pnpm test` (con los e2e de `examples/app` y `examples/more/basic`) y comparar los tamaños del cargador (1946 bytes) y del panel (31744). Verificación: todo en verde, con el mismo número de pruebas que al empezar más las nuevas, y los tamaños sin cambio.
