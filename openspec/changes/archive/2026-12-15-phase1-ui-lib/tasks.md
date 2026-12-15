# Tasks

## 1. Línea base y comprobaciones nuevas

- [x] 1.1 Dejar un script de medida en el scratchpad que compile `ui` e imprima el peso de `overlay.js` y `app.js` con gzip nivel 9 de Node, y anotar la línea base. Verificación: imprime 1945 y 31692 antes de tocar código; `pnpm test` da ui 256 y architecture 25.
- [x] 1.2 Hacer que `parseSource` devuelva los `import` estáticos y escribir `findDeepImports` con sus pruebas de cadenas: archivo externo que importa un interno, que importa el `index`, y prueba de la propia librería. Verificación: pruebas de `project/architecture/` en verde.
- [x] 1.3 Escribir `findLibLayering` y `findLibsWithoutIndex` con sus pruebas. Verificación: un `import` de `lib` hacia `components` falla y hacia otra librería pasa; una carpeta sin `index` falla.
- [x] 1.4 Escribir `findUnusedIndexExports` con sus pruebas y añadir `ui/gallery` a los archivos que cuentan como consumidores. Verificación: un `index` que reexporta un nombre que nadie usa fuera de la librería falla.
- [x] 1.5 Ampliar el script que mueve archivos (scratchpad) para apuntar al `index` cuando el importador queda fuera de la librería y para fusionar `import` duplicados. Verificación: movimiento de prueba sobre `shortcuts` con `tsc` y pruebas en verde.

## 2. Librerías sin dependencias entre sí

- [x] 2.1 Crear `lib/geometry` (con `Rect`, `Point`, `Measurable`, `rectOf`, y `Highlight` importando `Rect` de ella) y `lib/page-input` (`blockPressEvents`, `swallowNextClick`, `releaseButtonFocus`, `consumeEscape`). Verificación: `pnpm --filter @pickprompt/ui typecheck` y pruebas de `ui` en verde; las pruebas de `blockPressEvents` pasan a `test/lib/page-input/`.
- [x] 2.2 Crear `lib/shortcuts`, `lib/icons` y `lib/isolation` con sus `index` y mover sus pruebas a `test/lib/`. Verificación: typecheck y pruebas en verde; medida del cargador sin aumento.
- [x] 2.3 Crear `lib/drag` dividiendo `position.ts` y `startPanelDrag.ts` en un símbolo principal por archivo. Verificación: typecheck y pruebas en verde, incluida la de `position`; medida del cargador y del panel sin aumento.
- [x] 2.4 Crear `lib/logs` (`filterLogs` y `captureConsole`, con la prueba que hoy está en `test/loader/`), `lib/capture` y `lib/element-source`. Verificación: typecheck y pruebas en verde; el panel sin aumento.

## 3. El motor de la página

- [x] 3.1 Crear `lib/pick` con `Found` dentro y sin importar de `selection` ni de `components`, y `lib/selection` importando de `pick`, `page-input` y `geometry`. Verificación: `import/no-cycle` no reporta ciclo entre ellas; typecheck y pruebas en verde (las de `pick` y `selection` pasan a `test/lib/`).
- [x] 3.2 Quitar de las librerías los exports que nadie usa (`ConnectionOptions`, `EventView`, `PanelApi`, `PickHandlers`) y los que dejen de usarse al mover. Verificación: la regla de exports con consumidor pasa sobre `lib/`.

## 4. Conexión, lógica de markdown y pausa, y contrato

- [x] 4.1 Crear `lib/connection`, `lib/markdown` (`buildMarkdown`, `MarkdownContext`) y `lib/pause` (`toggleFreeze`), dejando `copyMarkdown.tsx`, `MarkdownPreview` y `showPauseToast.tsx` donde están con los `import` reescritos. Verificación: typecheck y pruebas en verde; medida sin aumento.
- [x] 4.2 Crear `lib/bridge` (`Bridge` y `loadBundle`) y mover la prueba de `loadBundle`. Verificación: typecheck y pruebas en verde; el cargador sin aumento.

## 5. Puntos de entrada y empaquetado

- [x] 5.1 Crear `ui/src/entries/` con los 7 archivos, actualizar `tsup.config.ts` y `tsconfig.loader.json`, y añadir `"sideEffects": false` a `ui/package.json`. Verificación: `pnpm build` genera `overlay.js`, `app.js`, `capture.js`, `markdown.js`, `pause.js`, `selection.js` y `dialogs.js`; el script de medida da cargador de 1946 bytes como máximo y panel de 31744 como máximo.
- [x] 5.2 Si el cargador supera su límite, aplicar los tres pasos de `design.md` en orden y pedir la decisión al usuario antes de subir el límite. Verificación: cargador por debajo de 1946, o decisión del usuario registrada.

## 6. Reglas automáticas

- [x] 6.1 Activar en `.oxlintrc.json` `import/no-cycle` sobre `ui/src/lib` y `no-console` sobre `ui/src`. Verificación: un ciclo y un `console.log` introducidos a propósito hacen fallar `pnpm lint`, y `pnpm lint` pasa sin ellos y tarda lo mismo que antes, con una diferencia de 2 s como máximo.
- [x] 6.2 Aplicar en `project/architecture/test/` las reglas existentes a `ui/src/lib` y `ui/src/entries`, y las nuevas (importación solo por `index`, capas, carpeta sin `index`, `index` que reexporta de más). Verificación: pasan con el código ya movido, y fallan al introducir a propósito un import interno desde `app`, un import de `components` desde `lib`, una segunda función en un archivo de `lib` y un `index` con un export que nadie usa.

## 7. Documentación y cierre

- [x] 7.1 Actualizar `.claude/rules/code-quality.md` (estructura de `ui`: `lib/`, `entries/`, `index` como única salida) y añadir la fila 8 a `docs/ROADMAP.md`. Verificación: la regla describe lo que hace la prueba de arquitectura; el roadmap lista el change; ningún documento de `docs/` nombra una ruta que ya no existe.
- [x] 7.2 Pasar `pnpm build`, `typecheck`, `lint`, `format:check`, `pnpm test` y los e2e de `examples/more/basic` (59 pasan, 8 omitidas) y `examples/app` (66 pasan, solo falla "la tarjeta de avance sale arriba a la izquierda", preexistente) con el agente `pnpm dev:agent` temporal. Verificación: mismos números que la línea base más las pruebas nuevas de `architecture`, y pesos del cargador y del panel dentro de sus límites.
