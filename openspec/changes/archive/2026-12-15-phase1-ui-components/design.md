# Design

## Context

Motivación y medición en `proposal.md` (Why). Lo que condiciona el enfoque:

- **Pesos de partida** (gzip nivel 9 de Node, como los mide `examples/more/basic/test/loader.spec.ts`): cargador 1946 de 1946 y panel 31565 de 31744, es decir, **179 bytes de margen en el panel**. Registrar el CSS desde cada componente añade código a unos 55 módulos, así que se mide pronto (ver Riesgos).
- **Cómo se montan los estilos hoy.** El panel adopta una sola hoja con `STYLES` (tokens, base, y unos 60 CSS en orden manual) y después, aparte, la hoja del tema del usuario. Los bundles bajo demanda no repiten nada: `showToast` y los diálogos pasan a `mountInShadow` solo su CSS extra, y el shadow root ya tiene el resto.
- **Orden de la cascada.** `STYLES` empieza por `variantCss`, `surfaceCss` y `controlCss`, y sigue con los componentes; con el registro, el orden pasa a ser el de evaluación de módulos (las dependencias primero), que ya pone `common` antes que cada componente porque todos lo importan.
- **Dependencias de pantalla.** `components/` solo depende de `common`, de otros componentes y de `lib`. Los componentes de la aplicación dependen de `app/store`, de otros componentes de la aplicación, de `components` y de `lib`. El store importa tipos de `AnswerPanel/ThreadEntry` y `LiveActivity/addActivity` (inversión que resuelve el change 4).
- **Lo que ya existe y se reutiliza:** el patrón de estado compartido entre bundles con `Symbol.for` (`components/common/useDismiss.ts`), el script `moveFiles2.py` del scratchpad y las funciones puras de `project/architecture/`.

## Goals / Non-Goals

**Goals:**
- Que cada componente sea una carpeta con su `index.tsx` listo para usar, sin listas de CSS aparte.
- Que `components` y `components-app` queden separados por una regla automática.
- Que no cambie ni el aspecto ni el comportamiento: lo demuestran un volcado de estilos calculados y capturas, antes y después.

**Non-Goals:**
- El store y las banderas de pantalla (change 4). `ui/src/app/store/` queda donde está.
- Cambiar la API o el aspecto de un componente.
- Reordenar el CSS "para mejorar": si el orden de evaluación cambia un resultado, se corrige con una importación explícita, no a mano.

## Decisions

- **`index.tsx` es el componente.** Lo pidió el usuario: la carpeta queda lista para usar e importa su CSS. Es una excepción a "el nombre del archivo es el símbolo" (`.claude/rules/code-quality.md`, sección 3), que se anota ahí con la aprobación del usuario. Coste conocido: muchas pestañas del editor llamadas `index.tsx`. Las piezas internas que no son un componente independiente (por ejemplo `HistoryList.tsx`) se nombran por su símbolo; un componente anidado con CSS propio es una carpeta con su `index.tsx`, igual que uno de primer nivel. Alternativa descartada: `Dock.tsx` más un `index.ts` que reexporta, que deja el componente sin su CSS.
- **`components/` y `components-app/`.** Mapa de lo que cambia (el resto de `components/` solo cambia por dentro):

  | Hoy | Pasa a |
  | --- | --- |
  | `app/<22 componentes>` | `components-app/<mismo nombre>/` |
  | `app/App.tsx` y `app/keyboard/useShortcutKeys.ts` | `components-app/App/` (`index.tsx` y `useShortcutKeys.ts`) |
  | `app/geometry/placeNear.ts`, `slotRect.ts` | `lib/geometry` (funciones puras) |
  | `app/geometry/useElementRect.ts` | `components-app/common/useElementRect.ts` |
  | `app/AnswerPanel/blocks/*` | `components-app/AnswerBlocks/` (`AnswerBlockView`, `EndpointBlock`, `FileList` y `QuestionBlock` anidados) |
  | `app/Attachments` | `components-app/AttachButtons/` y `components-app/AttachmentChips/` |
  | `mount/mountInShadow.ts`, `showToast.tsx`, `pause/showPauseToast.ts` | `components-app/common/` |
  | `markdown/MarkdownPreview` y `copyMarkdown.tsx` | `components-app/MarkdownPreview/` |
  | `dialogs/history/*` | `components-app/HistoryDialog/` (con `openHistory`, `historyApi` y `stateLabels`) |
  | `dialogs/preview/*` | `components-app/ImagePreview/` (con `openPreview`) |
  | `dialogs/shortcuts/*` | `components-app/ShortcutsDialog/` (con `openShortcuts` y `shortcutName`) |
  | `app/styles.ts`, `dialogs/dialogStyles.ts`, `gallery/styles.ts` | se eliminan |
  | `theme/tokens.css`, `theme/base.css` | se quedan en `theme/`; los pasan las entradas a `adoptStyles` |
  | `app/store/` | no se toca |

  `components-app/common/` agrupa lo compartido por varios componentes de la aplicación y por los bundles bajo demanda (`mountInShadow`, `showToast`, `showPauseToast`, `useElementRect`), con un `index.ts`, como `components/common/`.
- **`lib/styles`: `registerStyles(css)` y `adoptStyles(shadow, primero)`.**
  - El estado vive en un objeto compartido por todos los bundles (`globalThis[Symbol.for('pickprompt.styles')]`, mismo patrón que `useDismiss`) con dos partes: el conjunto de CSS ya conocidos y la lista de pendientes.
  - `registerStyles(css)` ignora lo vacío o ya conocido y apunta el resto como pendiente. Se llama una vez por archivo `.css`, desde el `index.tsx` del componente, al cargarse el módulo.
  - `adoptStyles(shadow, primero = [])` crea una hoja con `primero` (variables y base) seguido de los pendientes, la añade al shadow root y vacía los pendientes. El panel la llama una vez; `mountInShadow` la llama en cada montaje (no hace nada si no hay pendientes).
  - Los bundles bajo demanda dejan de quitar su hoja al cerrar. Antes se quitaba y se recreaba en cada montaje; ahora los estilos ya son "conocidos" y no volverían a adoptarse, así que quitarlos dejaría la segunda apertura sin estilos. Mantenerlos no tiene coste visible.
  - La hoja del tema del usuario sigue adoptándose aparte y después, como hoy.
  - Alternativas descartadas: generar las listas con un script (sigue habiendo dos sitios y no deduplica); que cada bundle bajo demanda adopte su lista completa (las reglas repetidas se añadirían después de las del tema y podrían pisarlas); un plugin de `esbuild` que concatene el CSS (más herramienta, y tampoco resuelve el reparto entre bundles).
- **`mountInShadow(view)` sin CSS.** Deja de recibir la cadena de estilos. `showToast(title, body, tone)` pierde su parámetro `extraCss`: `MarkdownPreview` registra su propio CSS al importarse. Es un cambio de firma interno, sin consumidores fuera de `ui`.
- **Capas, con una tabla en la prueba de arquitectura.** `lib` solo importa `lib`; `components` importa `components` y `lib`; `components-app` importa `components-app`, `components`, `lib` y, de forma provisional, `app/store`. La función `findLibLayering` se generaliza a `findLayering(file, source)` con esa tabla. Alternativa descartada: reglas de `no-restricted-imports` por carpeta (repiten la tabla en `.oxlintrc.json` y no resuelven rutas relativas).
- **Reglas nuevas, como funciones puras de `project/architecture/`.** `findFoldersWithoutIndex` generaliza `findLibsWithoutIndex` (librería: `index.ts` o `index.tsx`; componente: `index.tsx`; `common`: `index.ts`). `findUnregisteredStyles` recibe los archivos de una carpeta y marca el `.css` que su `index.tsx` no importa y registra (comprueba la importación del archivo y la llamada a `registerStyles`).
- **Orden de transición.** Mientras se convierten los componentes, cada `index.tsx` conserva `export { default as xCss }` para que `styles.ts` siga funcionando. Un solo paso (el "cambio") hace que el panel, `mountInShadow` y la galería usen `adoptStyles` y elimina las listas y esos reexports. Así cada paso intermedio compila y pasa las pruebas.
- **Verificación visual: dos medidas.** (1) Volcado de estilos calculados: se recorre el árbol del shadow root de cada estado y se guardan, por elemento, los valores calculados de todas las propiedades; la comparación antes y después detecta cualquier cambio de cascada sin depender del antialiasing. (2) Capturas de Playwright de la galería (claro y oscuro) y de los estados del playground (barra, compositor, lista de picks, panel de respuesta, diálogo de historial, atajos, avisos de pausa y de markdown). Los scripts viven en el scratchpad; no se añaden al repositorio, porque las capturas dependen de la máquina.
- **Tests.** `test/` repite `src/`: `test/app/*` pasa a `test/components-app/`, salvo `test/app/store/`; `test/dialogs`, `test/mount` y `test/markdown` se reparten por componente; `placeNear.test.ts` pasa a `test/lib/geometry/`. Las pruebas de `components` no cambian de sitio.
- **Documentación.** `.claude/rules/code-quality.md` (secciones de `ui`), `docs/DESIGN.md` (sección Componentes), `docs/ROADMAP.md` (fila 9) y las rutas de `docs/` que cambien. La regla se edita con la aprobación del usuario, como pide la propia regla.

## Risks / Trade-offs

- [El panel supera 31744 bytes: tiene 179 de margen y cada componente suma dos líneas] → se convierte primero `components/common` más tres componentes (`Button`, `Icon`, `Tooltip`) y se mide; el registro solo incluye los CSS de los componentes que el panel usa, lo que puede compensar. Si aun así no cabe, se pausa y se pregunta al usuario antes de subir el límite o de cambiar de enfoque.
- [El orden de la cascada cambia y algo se ve distinto] → el volcado de estilos calculados lo detecta; la corrección es una importación explícita (por ejemplo, que el componente que necesita ir después importe al que debe ir antes), nunca reordenar.
- [`"sideEffects": false` elimina el registro] → el registro está dentro del módulo del componente, que se incluye cuando se usa; se comprueba con el volcado de estilos y con los pesos.
- [Los bundles bajo demanda crecen por el CSS de los componentes que importan] → no tienen límite propio; se mide y se anota; los componentes que el panel ya adoptó no se vuelven a adoptar en tiempo de ejecución.
- [Una apertura repetida de un diálogo pierde estilos] → hay un escenario en la spec y una prueba (abrir, cerrar, abrir) del diálogo y del aviso.
- [Muchos archivos se renombran a `index.tsx`] → cambia el historial por archivo; `git` detecta los renombrados por contenido. El usuario maneja git.
- [El store sigue importando de componentes (`ThreadEntry`, `addActivity`)] → la capa `app/store` no tiene regla todavía; el change 4 resuelve la inversión y activa su regla.
- [`jsdom` no implementa hojas de estilo constructables] → las pruebas de `lib/styles` y del montaje usan un `shadowRoot` y una `CSSStyleSheet` de prueba; el comportamiento real lo cubren los e2e.
