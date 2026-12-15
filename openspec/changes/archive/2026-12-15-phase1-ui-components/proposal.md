# Proposal

## Why

Es el change 3 de 4 de la limpieza de código (`phase1-clean-backend` y `phase1-ui-lib` ya están archivados; sigue `phase1-ui-stores`). Cubre las piezas de pantalla de `ui`: componentes genéricos, componentes de la aplicación, diálogos y avisos. Lo que dejó el change anterior y lo que mide el código hoy (solo lectura):

- **Todo está bajo `app/`.** `ui/src/app/` tiene 22 componentes de la aplicación junto a `store/`, `geometry/`, `keyboard/`, `App.tsx` y `styles.ts`. Los diálogos (`dialogs/`), los avisos (`mount/`, `pause/`) y la vista previa de markdown (`markdown/`) son más componentes de la aplicación repartidos en cuatro carpetas más.
- **El CSS se declara a mano en tres sitios.** `app/styles.ts` (101 líneas, unas 60 importaciones), `dialogs/dialogStyles.ts` (9) y `gallery/styles.ts` (64) repiten la misma lista, en un orden manual. Añadir un componente exige tocar su carpeta y dos listas; olvidar una lista no da error, solo un componente sin estilos.
- **Los bundles bajo demanda arrastran un parche.** `showToast` pasa `toastCss + extraCss` a `mountInShadow`, que crea una hoja por cada montaje y la quita al cerrar, para que lo que el panel ya tiene no se duplique.
- **Los 31 componentes genéricos ya están bien separados.** `ui/src/components/` solo depende de `common`, de otros componentes y de `lib`, y ninguno conoce un store. Falta que cada carpeta sea el componente "listo para usar": hoy `index.ts` solo reexporta `Button` y `buttonCss`.
- **Dependencias de pantalla en lugares equivocados.** `geometry/placeNear.ts` y `geometry/slotRect.ts` son funciones puras sobre `lib/geometry` que viven dentro de `app/`. El diálogo de historial importa `AnswerPanel/blocks/AnswerBlocks`, un componente de otra carpeta de la aplicación.
- **10 exports sin uso** fuera de `lib` y del store (`AppProps`, `PositionPickerProps`, `TypePickerProps`, `IconActionProps`, `panelCss`, `HistoryListProps`, `HistoryQuery`, `PAGE_SIZE`; `MessageMode` y `Thread` son del store y se tratan en el change 4), y `Attachments.tsx` exporta dos componentes (`AttachButtons`, `AttachmentChips`).

## What Changes

- **`ui/src/components-app/`** para los componentes propios de la aplicación (Dock, Composer, AnswerPanel, los diálogos y los avisos…), y `components/` se queda para los genéricos. `components-app/` sustituye a `app/`, `dialogs/`, `mount/`, `markdown/` y `pause/`.
- **Cada componente es una carpeta cuyo `index.tsx` es el componente.** Importa su CSS y lo deja listo para usar. Las piezas internas se nombran por su símbolo. Es una excepción a "el nombre del archivo es el símbolo" que se anota en `.claude/rules/code-quality.md`.
- **El CSS se registra solo.** Una librería nueva, `lib/styles`, ofrece `registerStyles(css)` (el `index.tsx` de cada componente lo llama al cargarse) y `adoptStyles(shadow, primero)` (adopta lo registrado en el panel). El registro se comparte entre bundles y se deduplica por contenido: un bundle bajo demanda solo añade lo que el panel no tenía. Desaparecen `app/styles.ts`, `dialogs/dialogStyles.ts` y `gallery/styles.ts`, y `mountInShadow` deja de recibir CSS.
- `placeNear` y `slotRect` pasan a `lib/geometry`; `useElementRect` a `components-app/common/`; `useShortcutKeys` junto a `App`; los bloques de respuesta (`AnswerBlocks`, `AnswerBlockView`, `EndpointBlock`, `FileList`, `QuestionBlock`) a un componente propio, `AnswerBlocks`, que usan `AnswerPanel` y el diálogo de historial.
- Quitar los exports sin uso de `ui` que no son de `lib` ni del store, y partir `Attachments` en dos componentes.
- Mover `ui/test/` para repetir la estructura nueva.
- Ampliar las comprobaciones automáticas: capas (`components` no conoce `components-app`; `components-app` no importa lo que no debe), cada carpeta de componente con `index.tsx`, carpeta con CSS que llama a `registerStyles`, y las reglas de comentarios, símbolo principal y exports sobre `components` y `components-app`.
- Verificación visual: capturas de la galería (claro y oscuro) y de los estados del playground antes y después, que tienen que ser idénticas.

**Sin cambios de comportamiento ni de apariencia**: la maqueta `docs/design/mockup.html` manda y no se toca. `ui/src/app/store/` tampoco se toca ni se mueve: queda, de forma temporal, como única carpeta de `app/`.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities
- `code-architecture`: las reglas de comentarios, símbolo principal y exports con consumidor pasan a cubrir `ui/src/components` y `ui/src/components-app`, y se añaden dos requisitos: las capas de `ui` y los componentes como carpeta con `index.tsx` y CSS registrado.
- `ui-components`: se añade un requisito sobre los estilos: un componente lleva sus estilos allí donde se muestre y no se duplican entre bundles.

## Impact

- `ui/src/` (carpetas `app`, `dialogs`, `mount`, `markdown`, `pause`, `theme`, `components` y las nuevas `components-app/` y `lib/styles/`; los 7 archivos de `entries/`), `ui/test/`, `ui/gallery/`, `ui/tsup.config.ts` si cambia algo de CSS.
- `project/architecture/` (capas, índices de componentes, CSS registrado).
- `.claude/rules/code-quality.md` (secciones de `ui`), `docs/DESIGN.md` (sección Componentes), `docs/ROADMAP.md` (fila 9) y las rutas de `docs/` que cambien.
- Fuera de alcance: el store y su estructura, las banderas de pantalla que viven en los stores (change 4; el store global se llamará `global-store`), cualquier cambio de aspecto y las dependencias de terceros. Sin IDs de `docs/FEATURES.md`: es deuda técnica, como los changes de limpieza anteriores.
