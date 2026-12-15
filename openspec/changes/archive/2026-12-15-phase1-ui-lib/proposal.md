# Proposal

## Why

Es el change 2 de 4 de la limpieza de código (`phase1-clean-backend` ya está archivado; siguen `phase1-ui-components` y `phase1-ui-stores`). Cubre solo `ui`, y solo la parte que es librería: lo que no conoce la pantalla ni los stores y puede ser una caja negra con una única salida.

Hoy `ui/src/` tiene 19 carpetas al mismo nivel: `app`, `components`, `dialogs`, `mount` (pantalla) junto a `drag`, `icons`, `isolation`, `shortcuts`, `connection`, `pick`, `selection`… (lógica sin pantalla), más `bundles`, `loader` y `main.ts` (entradas). Quien lee el código no sabe qué es una pieza independiente y qué depende de la app. Lo que muestra la medición (solo lectura):

- `pick` y `selection` forman un ciclo. `selection` importa 7 piezas de `pick` y `pick` importa el tipo `Found` de `selection`.
- `pick/rectOf.ts` importa de `components/Highlight` solo un tipo, `Rect`. No es el componente: una lógica de la página depende de una pieza de pantalla por un tipo mal ubicado.
- 32 archivos importan por ruta directa de estas carpetas; ningún `index` marca qué es público. Por ejemplo, `app` importa 8 archivos distintos de `pick`.
- Hay 7 bundles IIFE (`tsup.config.ts`) y sus puntos de entrada están repartidos: `loader/loader.ts`, `main.ts`, `capture/capture.ts`, `markdown/markdown.ts`, `pause/pause.ts`, `selection/selection.ts` y `dialogs/dialogs.ts`.
- 14 exports de `ui` no los importa nadie; los de las librerías son `ConnectionOptions`, `EventView`, `PanelApi` y `PickHandlers`. Los de `app`, `components` y `dialogs` se tratan en los changes 3 y 4.
- Dos archivos de las librerías exportan más de un símbolo principal: `drag/position.ts` (`readPosition`, `savePosition`, `toStyle`) y `drag/startPanelDrag.ts` (`startPanelDrag`, `toPanelStyle`).
- No hay comentarios ni `console.*` en `ui/src`, así que no hay nada que limpiar en eso.

## What Changes

- Crear `ui/src/lib/<nombre>/` con una carpeta por librería y un `index.ts` como única salida; nadie fuera de ella importa sus archivos internos. Librerías: `drag`, `icons`, `isolation`, `shortcuts`, `element-source`, `connection`, `capture`, `logs`, `pick`, `selection`, `markdown` (la lógica de `buildMarkdown`), `pause` (la de `toggleFreeze`), `bridge` (el contrato entre cargador y panel, y `loadBundle`) y dos nuevas que salen de romper el ciclo: `geometry` y `page-input`.
- Romper el ciclo `pick`/`selection`: las primitivas que ambas comparten pasan a `geometry` (`Rect`, `Measurable`, `Point`, `rectOf`) y `page-input` (`blockPressEvents`, `swallowNextClick`, `releaseButtonFocus`, `consumeEscape`), y `Found` pasa a `pick`, que define el contrato del arrastre. La dependencia queda en un solo sentido: `selection` usa `pick`.
- `Rect` sale de `components/Highlight` a `geometry`. `Highlight` pasa a importarlo de allí.
- Crear `ui/src/entries/` con los puntos de entrada de los 7 bundles y actualizar `tsup.config.ts`. Los nombres de los archivos generados no cambian.
- Quitar los exports que nadie usa en las librerías y dividir `position.ts` y `startPanelDrag.ts` para cumplir "un símbolo principal por archivo".
- Mover `ui/test/` para repetir la estructura nueva.
- Ampliar las comprobaciones automáticas a `ui/src/lib` y `ui/src/entries`: comentarios, símbolo principal, exports con consumidor, importación solo por `index`, y que una librería no importe de `components`, `app`, `mount`, `dialogs` ni de stores. Ciclos con `import/no-cycle` de `oxlint`.
- Añadir `"sideEffects": false` a `ui/package.json` y medir cargador y panel en cada paso, porque el cargador mide 1945 de 1946 bytes.

Sin cambios de comportamiento: no cambia ninguna interfaz, mensaje ni protocolo, y los bundles se llaman igual.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities
- `code-architecture`: las reglas de comentarios, símbolo principal y exports con consumidor pasan a cubrir `ui/src/lib` y `ui/src/entries`, y se añaden dos requisitos: las librerías de `ui` solo salen por su `index` y no dependen de la pantalla, y los puntos de entrada de los bundles viven en `entries/`.

## Impact

- `ui/src/` (carpetas `drag`, `icons`, `isolation`, `shortcuts`, `element-source`, `connection`, `capture`, `logs`, `pick`, `selection`, `markdown`, `pause`, `bundles`, `loader`; archivos `main.ts` y los 5 de entrada de bundles; se reescriben los `import` de unos 32 archivos de `app`, `components`, `dialogs`, `mount` y de las pruebas), `ui/test/`, `ui/tsup.config.ts`, `ui/tsconfig.loader.json` y `ui/package.json`.
- `project/architecture/` y `.oxlintrc.json`.
- `.claude/rules/code-quality.md` (sección de estructura de `ui`) y `docs/ROADMAP.md`.
- Fuera de alcance: `components`, `app`, `mount`, `dialogs` y los stores (changes 3 y 4; el store global se llamará `global-store`), `theme`, cualquier cambio de comportamiento y las dependencias de terceros. Sin IDs de `docs/FEATURES.md`: es deuda técnica, como los changes de limpieza anteriores.
