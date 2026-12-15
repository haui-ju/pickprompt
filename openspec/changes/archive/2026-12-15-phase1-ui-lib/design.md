# Design

## Context

Motivación y medición en `proposal.md` (Why). Lo que condiciona el enfoque:

- Línea base (antes de tocar nada): cargador `overlay.js` 1945 bytes, panel `app.js` 31692, ambos con gzip nivel 9 de Node, que es como los mide `examples/more/basic/test/loader.spec.ts` (límites 1946 y 31744). Pruebas: `ui` 256, `architecture` 25. El cargador solo tiene 1 byte de margen y el panel 52.
- `ui` no se publica: es un paquete privado que `tsup` empaqueta en siete bundles IIFE. Por eso no hace falta `exports` en su `package.json`: las salidas de las librerías son `index.ts` dentro de `src/lib/`.
- `esbuild` descarta código sin usar de un archivo que reexporta, pero solo si el módulo no tiene efectos secundarios (`"sideEffects": false`). `ui/src/components/common/useDismiss.ts` es un ejemplo de módulo con efecto al cargarse (`openLayers ??= []`), aunque está fuera de este change.
- Los tres consumidores de las librerías son el cargador, el panel y los bundles bajo demanda; el cargador es el más sensible al peso.
- `project/architecture/` ya tiene `parseSource` y las reglas de comentarios, símbolo principal y exports (capacidad `code-architecture`). Este change las amplía.
- Las herramientas que ya existen: `oxlint` con `import/no-cycle` y `no-restricted-imports`, y un script en el scratchpad para reescribir `import` relativos al mover archivos.

## Goals / Non-Goals

**Goals:**
- Que cada librería sea una carpeta con una sola salida y que ninguna dependa de la pantalla.
- Que las comprobaciones automáticas impidan volver atrás.
- Sin aumento de peso en ningún bundle.

**Non-Goals:**
- `components`, `app`, `mount`, `dialogs`, `theme` y los stores (changes 3 y 4). Lo de pantalla que cuelga de una carpeta que se mueve (por ejemplo `copyMarkdown.tsx` en `markdown/`) se queda donde está y solo cambia sus `import`.
- Cambiar la API de ninguna librería más allá de qué se exporta.
- Rehacer `entries/loader.ts` ni `entries/panel.ts`: se mueven tal cual y se afinan, si hace falta, en el change 3.

## Decisions

- **Una carpeta por librería, con `index.ts` como única salida.** El `index.ts` reexporta solo lo que se importa fuera de la librería. Alternativa descartada: `exports` por subpath en `ui/package.json`, pensado para paquetes que se publican, que añade configuración sin ventaja en un paquete privado.
- **Las librerías son 15.** Cada una se verificó contra los consumidores reales:

  | Librería | Contenido que sale por el `index` | Quién la usa |
  | --- | --- | --- |
  | `geometry` | `Rect`, `Point`, `Measurable`, `rectOf` | `pick`, `selection`, `app`, `components` |
  | `page-input` | `blockPressEvents`, `swallowNextClick`, `releaseButtonFocus`, `consumeEscape` | `pick`, `selection`, `app` |
  | `shortcuts` | `matchShortcut`, `isInOwnDialog` | cargador, `app`, `pick` |
  | `icons` | `ICON_PATHS`, `IconName`, `LOGO_MARKUP` | cargador, `app`, `components` |
  | `isolation` | `stopAtHost`, `isolateFromPage`, `keepOnTop` | cargador, panel |
  | `drag` | `readPosition`, `savePosition`, `toStyle`, `startDrag`, `startPanelDrag`, `toPanelStyle` y sus tipos | cargador, `app`, `components` |
  | `logs` | `filterLogs`, `captureConsole` | `app`, cargador |
  | `capture` | `captureElement`, `visibleTarget` | bundle `capture` |
  | `element-source` | `collectFrames` | `app` |
  | `connection` | `Connection`, `recoverInflight` | panel, `app`, `dialogs`, cargador (tipo) |
  | `pick` | `startPick`, `createLayers`, `MAX_ASIDE`, `describeElement`, `describeOrigin`, `buildSelector`, `chipLabel`, `readStyles`, `Found` | `app`, `selection`, `markdown` |
  | `selection` | `startArea`, `AreaHandlers`, `readTextSelection` | cargador (tipo), `app`, bundle `selection` |
  | `markdown` | `buildMarkdown`, `MarkdownContext` | `app`, cargador (tipo) |
  | `pause` | `toggleFreeze` | bundle `pause` |
  | `bridge` | `Bridge`, `loadBundle` | panel, `app` |

  Se descartó fusionar `pick` y `selection` en una: el motor de `selection` se carga bajo demanda en su propio bundle y mantenerlas separadas deja la frontera de carga visible.
- **Cómo se rompe el ciclo `pick`/`selection`.** El ciclo existía por dos cosas. (1) `selection` usa 7 piezas de `pick` que no son de `pick`: son primitivas de la página (`blockPressEvents`, `swallowNextClick`, `releaseButtonFocus`, `consumeEscape`) y de geometría (`rectOf`, `Point`, `Measurable`). Pasan a `page-input` y `geometry`, que no dependen de nadie. (2) `pick` usaba el tipo `Found` de `selection`, pero `Found` es lo que devuelve el manejador de arrastre de `startPick`: es contrato de `pick`. Pasa a `pick`. La dependencia queda en un sentido: `selection` usa `pick`, `page-input` y `geometry`.
- **`Rect` sale de `components/Highlight` a `geometry`.** Hoy `rectOf.ts` importa `Rect` de un componente; es solo un tipo. `Highlight` pasa a importarlo de `lib/geometry`, que es una dependencia permitida (`components` puede usar `lib`). Se descartó inyectar `Highlight` por parámetro: el problema no era el componente, sino la ubicación del tipo.
- **Los archivos con dos símbolos principales se parten.** `position.ts` en `readPosition.ts` (con `POSITION_KEY` y el tipo `Position`), `savePosition.ts` y `toStyle.ts`; `startPanelDrag.ts` en `startPanelDrag.ts` y `toPanelStyle.ts`.
- **Lo que no es librería no se mueve de carpeta en este change.** `mount` (depende de `components`), `dialogs`, `app`, `components`, `theme`, y los restos de pantalla de `markdown` (`copyMarkdown.tsx`, `MarkdownPreview`) y `pause` (`showPauseToast.tsx`) se quedan; solo se reescriben sus `import`. `src/markdown/` y `lib/markdown/` coexisten hasta el change 3, que reubica las piezas de pantalla.
- **`entries/` con 7 archivos.** `loader.ts`, `panel.ts` (hoy `main.ts`), `capture.ts`, `markdown.ts`, `pause.ts`, `selection.ts` y `dialogs.ts`. `tsup.config.ts` mantiene los nombres de salida (`overlay`, `app`, `capture`, `markdown`, `pause`, `selection`, `dialogs`) y cambia solo las rutas de entrada. `loader.ts` y `panel.ts` no son finos: el primero contiene el código del botón y la activación, que se ejecuta al cargarse y no tiene otro consumidor; el segundo es la raíz de composición del panel. Se mueven sin cambios. `tsconfig.loader.json` pasa a incluir solo `src/entries/loader.ts`.
- **`"sideEffects": false` en `ui/package.json`.** Garantiza que `esbuild` descarte lo que un `index.ts` reexporta y nadie usa. Es lo que protege el 1 byte del cargador. Las entradas ejecutan código al cargarse, pero una entrada de `tsup` siempre se incluye. Si midiendo el cargador crece, se sigue en este orden: (1) revisar qué arrastra el `index`; (2) dividir en una librería más pequeña la parte que solo usa el cargador; (3) subir el límite, con aprobación del usuario y lo mínimo posible.
- **Qué comprueba cada herramienta.**
  - `oxlint`: `import/no-cycle` sobre `ui/src/lib`, y `no-console` sobre `ui/src`. El plugin `import` hay que activarlo en `plugins` de nivel superior: dentro de un `override` no tiene efecto (comprobado con un ciclo a propósito). Activarlo en todo el proyecto no añadió ningún error y `pnpm lint` sigue tardando alrededor de 1 s.
  - Prueba de arquitectura (`project/architecture/`), con funciones puras nuevas:
    - `findDeepImports`: un archivo fuera de `lib/<A>/` que importa un archivo de `lib/<A>/` que no es su `index`. Las pruebas de `ui/test/lib/<A>/` pueden importar los internos de su librería.
    - `findLibLayering`: un archivo de `lib/` cuyo `import` relativo resuelve fuera de `lib/`.
    - `findLibsWithoutIndex`: una carpeta de `lib/` sin `index.ts` ni `index.tsx`.
    - `findUnusedIndexExports`: un `index.ts` que reexporta un nombre que ningún archivo fuera de su librería menciona. La regla general de exports no sirve aquí, porque cuenta como uso el archivo de la propia librería que define el símbolo.
  - La regla de comentarios, símbolo principal y exports existentes se extiende a `ui/src/lib` y `ui/src/entries`.
  `parseSource` pasa a devolver también los `import` estáticos. Se descartó expresar "solo por el index" en `oxlint` (`no-restricted-imports` no distingue las pruebas de la propia librería ni resuelve rutas).
- **Cómo se reescriben los `import`.** Con el script del scratchpad ampliado: mueve los archivos, reescribe los especificadores relativos y, si el importador queda fuera de la librería, apunta al `index` en lugar de al archivo interno y fusiona los `import` que resultan duplicados. Se verifica con `tsc` y las pruebas después de cada librería. Alternativa descartada: reescribir a mano 32 archivos, más lenta y con más riesgo.
- **Pruebas.** `ui/test/` repite `src/`: las de `drag`, `icons`, `isolation`, `shortcuts`, `element-source`, `connection`, `capture`, `logs` (incluida la de `captureConsole`, hoy en `test/loader/`), `pick`, `selection`, `markdown`, `pause` y `bridge` (la de `loadBundle`, hoy en `test/bundles/`) pasan a `test/lib/<nombre>/`.
- **Documentación.** `.claude/rules/code-quality.md` recibe la estructura de `ui` (`lib/`, `entries/`, `index` como única salida) y una nota sobre qué comprueba cada herramienta. Se edita con la aprobación del usuario, como pide la propia regla. `docs/ROADMAP.md` añade la fila 8.

## Risks / Trade-offs

- [El cargador sube de 1945 a más de 1946 bytes] → se mide al terminar cada librería con el script de medida (mismo gzip nivel 9 que la prueba); se aplican los tres pasos de la decisión `sideEffects` en ese orden.
- [El panel sube por la estructura] → mismo control, margen de 52 bytes; el movimiento de archivos no cambia el código, solo las rutas.
- [`import/no-cycle` o el plugin `import` de `oxlint` dan falsos positivos o tardan] → se prueba con un ciclo a propósito y se mide el tiempo de `pnpm lint`; si falla, se reemplaza por una función `findCycles` pura en `project/architecture/`.
- [Quitar un export que parece sin uso pero lo usa la galería (`ui/gallery`) o `examples/app`] → la comprobación pasa a contar `ui/gallery` como consumidor (hoy no está en la lista de archivos que lee) además de `examples`.
- [32 archivos de `app`, `components`, `dialogs` y pruebas cambian de `import`] → el cambio es mecánico y lo cubre `tsc` más las 256 pruebas; el comportamiento del panel lo cubren los e2e de `examples/app` y `examples/more`.
- [Convivencia temporal de `src/markdown/` y `lib/markdown/`] → se anota en el change 3 como primera tarea.
- [`index.ts` que reexporta de más por costumbre] → la regla `findUnusedIndexExports` lo rechaza.
