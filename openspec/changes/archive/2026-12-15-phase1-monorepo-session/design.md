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

- **Panel aislado de la página (F1.33).** El panel ya usa `z-index: 2147483647`; el fallo es que la app ve sus eventos y los trata como "fuera". `isolateFromPage(host)` detiene en el panel las pulsaciones, teclas y scroll; oculta a la página sus `focusin` y `focusout` (y el `focusout` de un campo de la app hacia el panel) con un listener de captura en `window`; y marca como atendido el `Escape` pulsado en él. El cargador hace lo mismo con el botón minimizado. No depende de ninguna librería ni de sus atributos. Se descartó mover el panel dentro de cada modal: exige reconocer cada librería (Radix no pone `aria-modal`), Radix lo cerraba igual porque calcula "fuera" con la ruta original del clic, y el `transform` de shadcn descolocaría el panel.
- **`<dialog>.showModal()`.** El navegador deja inerte todo lo de fuera, así que aquí no basta aislar: `followModalDialog(host)` mueve el panel dentro cuando el diálogo se abre (evento `toggle`) y lo devuelve a `body` al cerrarse. Sin `MutationObserver` ni polling.
- **Atajos.** `Alt + P` y los demás solo se ignoran dentro de los diálogos propios de pickprompt, no dentro de los de la app.
- **`Escape` durante Pick.** Pick y Área lo consumen en captura de `window`, para que no cierre el diálogo de la app.

## Risks / Trade-offs

- [La app no se entera de que un campo suyo perdió el foco hacia el panel] → no valida ni cierra nada mientras se usa pickprompt, que es lo que se busca.
- [Una librería que escuche "clic fuera" en fase de captura no se puede aislar] → MUI, Radix y shadcn no lo hacen; se revisa si aparece un caso.
- [Si la app quita un `<dialog>` modal sin cerrarlo, el panel se va con él] → vuelve con la siguiente pulsación.
- [Un `<dialog>` con `transform` cambia el `position: fixed` del panel] → el diálogo nativo no lo trae por defecto.
- [El usuario ya tiene la sesión en la raíz y los permisos antiguos allí] → no se migran; el aviso de `init` indica la carpeta nueva.
- [La búsqueda hacia abajo es instrucción de texto, no código] → se valida a mano en un monorepo de ejemplo (`project/examples/more/`, fuera de git).
- [Un monorepo sin `pnpm-workspace.yaml` ni `workspaces`] → no se detecta y no hay aviso; es el comportamiento actual y la detección por framework llega en F5.8.
