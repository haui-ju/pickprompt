# Tasks

## 1. Línea base y herramientas

- [x] 1.1 Anotar la línea base con el script de medida: cargador, panel y los otros 5 bundles, y el número de pruebas. Verificación: cargador 1946, panel 31565, `capture` 11137, `markdown` 7651, `pause` 7285, `selection` 1506, `dialogs` 19450; `ui` 256, `architecture` 56.
- [x] 1.2 Escribir en el scratchpad el volcado de estilos calculados y las capturas de la galería (claro y oscuro) y de los estados del playground (barra, compositor, lista de picks, panel de respuesta, historial, atajos, avisos de pausa y de markdown), y guardar la línea base antes de mover nada. Verificación: dos ejecuciones seguidas sin cambios dan un volcado idéntico (si no, se enmascara lo que varía y se repite).
- [x] 1.3 Generalizar `findLibLayering` a `findLayering` con la tabla de capas (`lib`, `components`, `components-app`) y su prueba. Verificación: un archivo de `components` que importa de `components-app` falla; uno de `components-app` que importa de `components` o de `app/store` pasa; las pruebas de `project/architecture/` en verde.
- [x] 1.4 Generalizar `findLibsWithoutIndex` a `findFoldersWithoutIndex` y escribir `findUnregisteredStyles` con sus pruebas. Verificación: carpeta sin `index.tsx` falla; carpeta con `Dock.css` cuyo `index.tsx` no importa el CSS o no llama a `registerStyles` falla; una carpeta sin CSS pasa.
- [x] 1.5 Preparar en el scratchpad el script que convierte una carpeta de componente (`Nombre.tsx` pasa a `index.tsx`, `index.ts` se elimina, se importa y registra el CSS, se conserva `export { default as xCss }` mientras exista `styles.ts`) y reutilizar `moveFiles2.py` para los movimientos. Verificación: prueba sobre `components/Divider` con `typecheck` y pruebas en verde.

## 2. Librería de estilos

- [x] 2.1 Crear `lib/styles` con `registerStyles` y `adoptStyles` y el estado compartido entre bundles, con su `index.ts` y sus pruebas (ignora lo vacío o conocido, adopta primero lo indicado y luego lo pendiente, vacía los pendientes, comparte el registro entre dos instancias del módulo). Verificación: pruebas en verde; la prueba de arquitectura de `lib` sigue pasando.
- [x] 2.2 Convertir `components/common`, `Button`, `Icon` y `Tooltip` y medir el panel. Verificación: `typecheck` y pruebas en verde; panel por debajo de 31744. Si no cabe, se pausa y se pregunta al usuario antes de seguir.

## 3. Componentes genéricos

- [x] 3.1 Convertir los 31 componentes de `components/` con el script (el `index.tsx` es el componente, importa y registra su CSS) y quitar los tipos `*Props` y `panelCss` que nadie usa. Verificación: `typecheck`, pruebas de `ui` y volcado de estilos idéntico; panel por debajo de 31744.

## 4. Componentes de la aplicación

- [x] 4.1 Pasar `placeNear` y `slotRect` a `lib/geometry` (con su prueba) y `useElementRect` a `components-app/common/`. Verificación: `typecheck` y pruebas en verde; el `index` de `geometry` reexporta solo lo que se usa.
- [x] 4.2 Mover y convertir a `components-app/` los componentes de la aplicación sin hijos: `AgentNotice`, `ElementCard`, `ElementMark`, `HoverHighlight`, `LogsRow`, `OriginNotice`, `PickOptions`, `PickTray`, `PinMarks`, `PositionPicker`, `QueueList`, `SlotMark`, `TargetLabel`, `ThemeButton` y `TypePicker`. Verificación: `typecheck`, pruebas y volcado idéntico.
- [x] 4.3 Mover y convertir `AnswerPanel`, `AnswerBlocks` (los bloques de respuesta), `LiveActivity`, `RequestStatus`, `Composer`, `PickList` y `Dock` (con `DockStatus`). Verificación: `typecheck`, pruebas y volcado idéntico.
- [x] 4.4 Partir `Attachments` en `AttachButtons` y `AttachmentChips`, y mover `App` con `useShortcutKeys` a `components-app/App/`. Verificación: `typecheck`, pruebas de `attachments` y `App` en verde, y `ui/src/app/` solo contiene `store/`.

## 5. Diálogos, avisos y vista previa

- [x] 5.1 Mover `mountInShadow`, `showToast` y `showPauseToast` a `components-app/common/` con su `index.ts`. Verificación: `typecheck` y la prueba de `showToast` en verde.
- [x] 5.2 Mover y convertir `HistoryDialog`, `ImagePreview`, `ShortcutsDialog` y `MarkdownPreview` (con `copyMarkdown`) a `components-app/`, y actualizar `entries/dialogs.ts`, `entries/markdown.ts` y `entries/pause.ts`. Verificación: `typecheck`, pruebas de diálogos y de markdown en verde; `dialogs/`, `mount/`, `markdown/` y `pause/` ya no existen en `ui/src`.

## 6. El cambio a registro automático

- [x] 6.1 Hacer que `mountInShadow` no reciba CSS y no quite la hoja al cerrar, que `showToast` pierda `extraCss`, y que `entries/panel.ts` y la galería adopten con `adoptStyles(shadow, [tokens, base])`. Verificación: pruebas de `mountInShadow` y `showToast` con una apertura repetida (abrir, cerrar, abrir) en verde.
- [x] 6.2 Eliminar `app/styles.ts`, `dialogs/dialogStyles.ts`, `gallery/styles.ts` y los reexports `xCss`. Verificación: `typecheck` y pruebas en verde; el volcado de estilos calculados y las capturas son idénticos a la línea base en todos los estados. Si el volcado difiere, se corrige con una importación explícita y se repite.
- [x] 6.3 Medir los 7 bundles. Verificación: cargador 1946 como máximo y panel 31744 como máximo; los pesos de los otros 5 anotados con su diferencia.

## 7. Limpieza y reglas automáticas

- [x] 7.1 Quitar los exports sin uso de `ui` fuera de `lib` y del store, y mover `ui/test/` para repetir `src/` (`test/app/*` a `test/components-app/` salvo `test/app/store/`; `test/dialogs`, `test/mount` y `test/markdown` por componente). Verificación: la regla de exports con consumidor no marca nada en `components` ni `components-app`; las 256 pruebas pasan.
- [x] 7.2 Activar en `project/architecture/test/` las reglas de comentarios, símbolo principal y exports sobre `ui/src/components` y `ui/src/components-app`, la tabla de capas, las carpetas con `index.tsx` y el CSS registrado. Verificación: pasan con el código movido y fallan al introducir a propósito un import de `components` hacia `components-app`, una carpeta sin `index.tsx`, un `.css` sin registrar y dos componentes en un archivo.

## 8. Documentación y cierre

- [x] 8.1 Actualizar `.claude/rules/code-quality.md` (`components`, `components-app`, `index.tsx` como componente y registro de CSS), la sección Componentes de `docs/DESIGN.md`, la fila 9 de `docs/ROADMAP.md` y las rutas de `docs/` que cambien. Verificación: ningún documento de `docs/` nombra una ruta que ya no existe y la regla describe lo que hace la prueba de arquitectura.
- [x] 8.2 Pasar `pnpm build`, `typecheck`, `lint`, `format:check`, `pnpm test` y los e2e de `examples/more/basic` (59 pasan, 8 omitidas) y `examples/app` (66 pasan, solo falla "la tarjeta de avance sale arriba a la izquierda", preexistente) con `pnpm dev:agent` temporal. Verificación: mismos números que la línea base más las pruebas nuevas, pesos dentro de los límites y volcado de estilos idéntico a la línea base.
