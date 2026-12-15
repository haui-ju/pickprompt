# Design

## Context

`pnpm exec pickprompt` resuelve el binario desde la carpeta del `package.json` más cercano; en la raíz de un monorepo donde solo la app depende de pickprompt, falla antes de ejecutar nuestro código. Por eso la guarda no puede vivir en el CLI. `allowed-tools` y los hooks de `SKILL.md` son estáticos y no pueden llevar una ruta de app. Ver proposal.md para el motivo.

## Goals / Non-Goals

**Goals:**
- Que la sesión se abra donde pickprompt funciona y que el usuario lo sepa al terminar `init`.
- Que `live`, `stop` y `history` fallen con una instrucción clara en vez de `command not found`.

**Non-Goals:**
- Hacer que los comandos funcionen desde la raíz del repo.
- Guardar la ruta de la app en `config.yaml`: ya vive dentro de la app y desde la raíz no se encuentra.

## Decisions

- **Sesión en la app.** Se descartaron `pnpm -C <app> exec …` (los permisos estáticos de `SKILL.md` no cubren la ruta y cada comando pediría aprobación) y un binario reenviador en la raíz (toca `package.json` y lockfile del usuario y añade una pieza). Esta opción no cambia comandos ni permisos de la skill.
- **`findWorkspaceRoot(startDir, readFile)`**: utilidad pura en `cli/src/init/`, sube por las carpetas padre y devuelve la primera con `pnpm-workspace.yaml` o un `package.json` con `workspaces`; si no hay, `undefined`. El lector de archivos se inyecta (regla de cajas negras); `init.ts` pasa uno sobre `node:fs`. No se justifica una librería: son 15 líneas y no hay nada probado que cubra este caso exacto sin traer el gestor de paquetes entero.
- **`init` devuelve `sessionHint`** (texto o `undefined`); `index.ts` solo lo imprime. La ruta se calcula con `path.relative` desde la raíz del workspace.
- **Búsqueda hacia abajo en la skill**: instrucciones en `live.md`, `stop.md` e `history.md` con un `find` acotado (sin `node_modules`). Se escribe una sola vez en el texto compartido que cada archivo enlaza, para no duplicar el bloque tres veces.
- **Permisos en la app**: `init.md` paso 5 pasa de `<raíz>/.claude/settings.local.json` a `<app>/.claude/…`, porque la sesión se abre en la app.

- **Panel dentro del modal (F1.33).** El panel ya usa `z-index: 2147483647`; el fallo es que MUI `TrapFocus` comprueba cada 50 ms que `document.activeElement` esté dentro de su raíz y, si no, devuelve el foco al modal, y marca el resto de la página como `aria-hidden`. Radix hace algo parecido y además pone `pointer-events: none` en `body`, que el panel hereda; `<dialog>.showModal()` deja inerte todo lo de fuera. Se descartó detener `focusin` en el panel (el intervalo de MUI no depende del evento) y observar el DOM para detectar modales (trabajo en reposo prohibido). Se elige `dockInModal(host)`: en `pointerdown` sobre el panel, si hay un `[aria-modal="true"]` o `dialog[open]`, el panel se mueve dentro del último; mientras está dentro, un `pointerdown` en `document` fuera del panel lo devuelve a `body`. El `pointerdown` ocurre antes del foco, así que el campo ya está dentro de la trampa al recibirlo. Además el panel fija `pointer-events: auto` para cortar la herencia de Radix.

## Risks / Trade-offs

- [Si el modal se cierra por código con el panel dentro, el panel se va con él] → el panel solo está dentro entre una pulsación en él y la siguiente fuera; el cierre habitual (clic, Escape) ocurre fuera del panel y lo devuelve antes.
- [Un ancestro del modal con `transform` cambiaría el `position: fixed` del panel] → MUI Dialog no lo usa en el elemento con `aria-modal`; se vigila en la prueba manual con Rupert.
- [El usuario ya tiene la sesión en la raíz y los permisos antiguos allí] → no se migran; el aviso de `init` indica la carpeta nueva.
- [La búsqueda hacia abajo es instrucción de texto, no código] → se valida a mano en un monorepo de ejemplo (`project/examples/more/`, fuera de git).
- [Un monorepo sin `pnpm-workspace.yaml` ni `workspaces`] → no se detecta y no hay aviso; es el comportamiento actual y la detección por framework llega en F5.8.
