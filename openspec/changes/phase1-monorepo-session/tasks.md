# Tasks

## 1. Detección del workspace

- [x] 1.1 Crear `project/cli/src/init/findWorkspaceRoot.ts` con lector inyectado. Verificación: `project/cli/test/init/findWorkspaceRoot.test.ts` cubre pnpm, `workspaces` en `package.json` y sin workspace.
- [x] 1.2 Hacer que `init` devuelva `sessionHint` con la ruta relativa de la app y que `cli/src/index.ts` lo imprima. Verificación: `project/cli/test/init/init.test.ts` comprueba el aviso dentro de un monorepo y su ausencia fuera.

## 2. Skill

- [x] 2.1 Actualizar `skills/pickprompt/references/init.md`: reglas de permiso en `<app>/.claude/settings.local.json` y paso final con la carpeta real. Verificación: lectura del archivo; no queda ningún "en la raíz" que se refiera a la sesión.
- [x] 2.2 Añadir el paso 0 (buscar `.pickprompt/` hacia abajo y pedir abrir la sesión allí) a `live.md`, `stop.md` e `history.md`, y quitar el "haz un `cd` aparte" de `live.md`. Verificación: prueba manual en un monorepo de ejemplo desde su raíz y desde la app.
- [x] 2.3 Añadir una línea sobre monorepos a `INSTALL.md`. Verificación: lectura del archivo.

## 3. Panel sobre modales

- [x] 3.1 Crear `project/ui/src/app/modal/dockInModal.ts` y usarlo en `ui/src/main.ts`, con `pointer-events: auto` en el panel. Verificación: `project/ui/test/app/modal/dockInModal.test.ts` cubre entrar en el modal al pulsar, volver a `body` al pulsar fuera, no moverse sin modal y no moverse al pulsar dentro del panel ya acoplado.

## 4. Cierre

- [x] 4.1 Ejecutar los tests y el linter de `project/cli`. Verificación: pasan sin errores.
- [x] 4.2 Añadir el change a la tabla de `docs/ROADMAP.md`. Verificación: aparece con F1.23 y F1.33.
