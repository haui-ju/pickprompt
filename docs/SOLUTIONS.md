# pickprompt — soluciones y plan

Picker visual solo para desarrollo: eliges un elemento de la página, escribes qué cambiar y el prompt llega a tu sesión de Claude Code con el contexto exacto (archivo, línea, estilos, captura). Claude edita y HMR lo muestra al instante.

Nació de las limitaciones del modo live de Impeccable. Se escribe desde cero (MIT), tomando solo las ideas.

## Problemas de la herramienta anterior y su solución

| Problema observado | Solución en pickprompt |
| --- | --- |
| Todo prompt se trata como "generar 3 variantes"; las preguntas y cambios puntuales se quedan en "Generating…" | Modo por defecto: **edición directa**. Un prompt, una edición, sin variantes ni wrappers |
| Steer escondido como campo pequeño | Pick y prompt son el flujo principal; no hay modos que elegir |
| El agente ignora las reglas del proyecto (degradó un `h1` a `h2`) | La skill `/pickprompt` obliga a leer las reglas del proyecto antes de editar y devuelve el contexto del elemento |
| Token distinto en cada sesión: `layout.tsx` queda siempre modificado en git | Línea inyectada **fija**; el token se negocia al conectar, solo para orígenes `localhost` |
| `live.js` de 14.000 líneas cargado en cada página | Loader de 1,9 KB; el overlay se descarga solo al activarlo |
| UI estirada o clonada tras Pick; hace falta F5 | Sin wrappers ni mutación del DOM de la app: el overlay vive en Shadow DOM |
| La barra tapa el footer de la página | Barra que se arrastra y recuerda su posición |
| Dependencia de un proyecto ajeno con 19.000 líneas de live | Repo propio, pequeño, sin depender del framework de la app |

## Presupuesto de rendimiento

| Regla | Cómo se cumple |
| --- | --- |
| Carga inicial casi nula | Loader `<script async>` de 1,9 KB gzip como máximo |
| Panel al iniciar | El panel se descarga al abrir la página salvo que el usuario haya minimizado la barra en esa pestaña |
| Cero trabajo en reposo | Sin `MutationObserver`, sin polling, sin listeners globales hasta activar Pick |
| Costo solo al apuntar | Un único `requestAnimationFrame` durante el hover |
| Captura solo al enviar | `modern-screenshot` se importa de forma dinámica |
| Aislado | Shadow DOM: sin relayout ni choque de estilos |
| Cero impacto en producción | La app no importa nada del paquete; `pickprompt check` falla en CI si el script aparece en un build de producción |

Metas medibles (Playwright): loader 1,9 KB gzip como máximo, panel 31,7 KB gzip como máximo, 0 ms de long task en reposo, resaltado a 60 fps.

Las comprueba el CI (`.github/workflows/ci.yml`) en cada push y pull request, junto con compilación, tipos, lint, formato, pruebas unitarias y los e2e de `project/examples/app`. `project/examples/more/` está fuera de git y solo corre en local.

## Estructura del repo

| Carpeta | Contenido |
| --- | --- |
| `docs/` | Documentación de diseño y planificación (este documento, `FEATURES.md`, `ROADMAP.md`, `BENCHMARK.md`) |
| `project/` | Código del proyecto (monorepo pnpm) |
| `openspec/` | Specs y changes de OpenSpec |
| `.claude/` | Skills de Claude Code para desarrollar este repo |

Dentro de `project/`:

| Ruta | Contenido |
| --- | --- |
| `ui` | UI del navegador: Pick, resaltado, barra de prompt, anotaciones, captura |
| `common` | Lo que comparten los paquetes: esquemas, tipos y códigos |
| `server` | Servidor local, cola de eventos y salida del poll (una línea JSON por evento) |
| `source` (fase 1) | Del elemento al archivo y línea (React, Vue, Svelte y respaldo por búsqueda en código) |
| `cli` | `serve`, `poll`, `reply`, `stats`, `init`, `activity`, `history`, `remove` y `check` |
| `skills/pickprompt/` | Skill distribuible `/pickprompt`: subcomandos `init`, `live` y `stop` |
| `examples/app/` | App Next.js de desarrollo y de pruebas de interfaz (`pnpm dev`); se versiona |
| `examples/more/` | Pruebas de otros frameworks y de contrato con la página (CSP estricta, loader); no se versiona |

## Stack

| Pieza | Elección | Por qué |
| --- | --- | --- |
| Lenguaje | TypeScript | Tipos compartidos entre overlay, servidor y CLI |
| Monorepo | pnpm workspaces | Igual que Rupert; instalación rápida y estricta |
| Build | tsup (esbuild) | ESM, CJS y bundle del overlay sin configuración |
| Overlay UI | Preact + Shadow DOM | ~4 KB; estilo aislado; sin depender de React |
| Estado del overlay | Un store de `zustand/vanilla` por archivo, una carpeta por tema, en `ui/src/global-store/` | Con `create()` haría falta `preact/compat`: 4 KB más |
| Estilos del overlay | CSS propio con variables; tema claro y oscuro con el mismo degradado de azul, violeta, fucsia y rosa | Control total del look; retemable con los tokens de cada proyecto |
| Servidor | Hono con `@hono/node-server` + `ws`, en módulos de controlador y servicio | Ligero y con helper de SSE; tiempo real con el panel |
| Poll para Claude | Script Node, un JSON por línea | Lo que `Monitor` entiende |
| Actividad en vivo y aprobación pendiente | Hooks `PreToolUse`, `PermissionRequest` y `Notification` (permiso) declarados en la skill | Se ve qué hace Claude sin gastar tokens |
| Formato de respuestas | Componentes propios sobre un subconjunto de Markdown | Una librería completa pesa demasiado |
| Captura | `modern-screenshot` | Funciona en el navegador sin extensión |
| Archivo y línea | Adaptador en el panel y traductores en el servidor (ver abajo) | Exacto en React 18 y 19 con Vite y Next, sin dependencias |
| Fuente de respaldo | Búsqueda por clases y texto | Cubre Vue, Svelte o HTML simple |
| Preferencias | `.pickprompt/config.yaml` | Legible y editable a mano |
| Historial | `entry.json` y `entry.md` por prompt | El overlay pinta desde el JSON; la persona y Claude leen el Markdown |
| Validación de eventos | Zod | Un solo esquema para el protocolo |
| CLI | `cac` | Ligero |
| Tests | Vitest (unitarios) + Playwright (E2E y rendimiento) | Cubren el ciclo completo y el presupuesto de rendimiento |
| Lint y formato | oxlint + Prettier | `typescript-eslint` no admite TypeScript 7 |
| Publicación | Changesets + GitHub Actions | Instalable desde GitHub hoy; npm cuando madure |
| Licencia | MIT | Reutilizable en cualquier proyecto |

## Carga bajo demanda

```
overlay.js  cargador sin librerías, hasta 1,9 KB: botón de reposo y atajo de Pick
app.js      panel; se descarga al abrir la página, salvo barra minimizada
capture.js  captura del elemento (dom-to-image-more); se descarga la primera vez que se pide
dialogs.js  diálogos del historial y de vista previa de imágenes; se descarga al abrir el primero
```

La línea insertada en la app sigue apuntando a `/overlay.js`. El atajo sale de `.pickprompt/shortcuts.yaml` y el servidor lo escribe ya traducido al principio del cargador. La posición se guarda en `localStorage` y "barra abierta" en `sessionStorage`.

## Elegir debajo de una capa

Con Pick activo, el panel pide al navegador todo lo que hay bajo el puntero (`elementsFromPoint`) y salta lo apartado, sin tocar la app. Lo marcado con `pointer-events: none` no cuenta como capa.

## Entrega de pedidos

```
pending --de uno en uno--> delivered --reply--> done | answer | error
   |                           |
   +--quitar                   +--escucha perdida 15 s / dejar de esperar--> interrupted (admite respuesta tardía)
```

Un pedido no caduca. `AgentService` da por presente al agente 15 s después de perderlo, para cubrir el re-armado de `Monitor`.

## De un elemento a su archivo

```
ui/src/lib/element-source/    QUIÉN pintó el elemento (navegador, menos de 1 KB)
server/src/element-source/    DÓNDE está en el código (servidor, POST /locate)
common/src/                   rawFrameSchema y sourceLocationSchema: lo único que comparten
```

| Caso | De dónde sale la línea |
| --- | --- |
| React 18 | `_debugSource`, directo |
| Vite y Next con Turbopack | Source map, por HTTP o en disco |
| Next con Webpack | Servicio `__nextjs_original-stack-frames` de Next |
| Vue y Nuxt | Archivo del componente |
| Svelte y SvelteKit | Archivo y línea |
| Angular | Archivo del componente |
| Con el plugin `pickprompt/vite` | Línea exacta del elemento, antes que cualquier adaptador |
| Sin framework reconocido o sin datos | Claude busca por texto y clases |

**Añadir un framework** es crear `ui/src/lib/element-source/frameworks/<nombre>Adapter.ts` (cumple `frameworks/FrameworkAdapter`: síncrono, sin red, devuelve `undefined` si el elemento no es suyo) y apuntarlo en `collectFrames.ts`. **Añadir un compilador** es crear `server/src/element-source/translators/<nombre>Translator.ts` (cumple `translators/PositionTranslator`) y apuntarlo en `element-source.service.ts`; lee solo a través de `reader/LocalReader`, que limita a archivos del proyecto y direcciones locales.

La comprobación con apps reales está en `project/examples/more/basic/test/frameworks.spec.ts` (local), con `PICKPROMPT_FRAMEWORKS=1`.

## De la respuesta de Claude a la ventana

```
reply answer (Markdown)  ->  server/src/answer/parseAnswer  ->  bloques  ->  ui/src/components-app/AnswerPanel
```

El análisis vive en el servidor para que el panel no cargue una librería de Markdown. Los bloques están en `common/src/answer/AnswerBlock.ts` y la forma de escribirlos en `skills/pickprompt/references/live.md`. Un archivo de la respuesta se abre con `POST /open` y `launch-editor`; la variable `LAUNCH_EDITOR` elige el editor.

## Instalación en un proyecto (Rupert u otro)

Por prompt, dentro del proyecto, en Claude Code:

> Instala pickprompt desde github.com/haui-ju/pickprompt en este proyecto y déjalo listo.

Por skill:

```bash
npx skills add haui-ju/pickprompt --skill pickprompt -a claude-code
```

y luego `/pickprompt init`. `init` prepara los frameworks de F5.8 a partir de una tabla (`cli/src/project/installTargets.ts`): añadir uno es añadir una entrada.

`pickprompt init` añade dentro de `<body>` una sola línea, solo en desarrollo:

```tsx
{process.env.NODE_ENV === "development" && <script async src="http://localhost:4300/overlay.js" />}
```

Sin imports, sin provider y sin dependencia en el bundle de la app. El puerto y la condición se pueden cambiar (`--port`, `--env NOMBRE=valor`) o poner la línea a mano (`--manual`). `pickprompt remove` la quita.

Las preferencias viven en `.pickprompt/config.yaml`, que se comparte por git:

| Clave | Por defecto | Qué hace |
| --- | --- | --- |
| `port` | `4300` | Puerto del servidor |
| `origins` | `localhost` y `127.0.0.1`, cualquier puerto | Quién recibe el token; `*` permite cualquier web |
| `theme` | `system` | `system`, `light` o `dark`; lo cambia el botón del panel |
| `deliverQueued` | `false` | Guarda lo enviado sin agente y lo ejecuta después |

Los tipos de pedido viven en `.pickprompt/templates/`, un `.md` por tipo con `name`, `icon`, `default` y `order`, más `common.md` para todos. `init` crea Normal, Preguntar e Insertar sin sobrescribir; el servidor los lee en cada pedido y sus reglas viajan con él. Si a un pedido le falta un dato, Claude responde `question`: el panel muestra las opciones y la respuesta vuelve como pedido nuevo con `replyTo`. Con Insertar, la posición elegida viaja en `position`. Una plantilla con `model` hace que la sesión delegue ese pedido a un subagente con ese modelo.

El historial vive en `.pickprompt/history/<AAAAMMDD>-<HHMM>-<id>/` (`entry.json` es la fuente y `entry.md` la vista). `pickprompt history` lo busca y `pickprompt history clear` lo limpia; `history.retentionDays` en `config.yaml` lo poda solo.

Se ignoran en git solo `session.json`, `history/` y `hooks.log`.

## Flujo de uso

1. `pnpm dev` y, en una sesión de Claude, `/pickprompt live` (levanta el servidor y escucha con `Monitor`).
2. En el navegador: `Alt + P` o el botón, Pick, elegir el tipo y escribir.
3. La sesión recibe el evento con el elemento, su archivo y línea y la plantilla del tipo; el panel muestra lo que Claude va haciendo.
4. Claude edita, o solo responde si era una pregunta; HMR muestra el cambio.
5. Claude contesta con `pickprompt reply`; el panel muestra el resultado y queda en el historial.

Hoy (fase 0) Claude responde sin editar, el evento lleva etiqueta y selector, y no hay tipos ni historial.

## Fases y MVPs

Detalle de cada característica en [FEATURES.md](FEATURES.md). Justificación de lo que se toma y se descarta en [BENCHMARK.md](BENCHMARK.md).

| Fase | Nombre | Qué se entrega | Cómo se valida |
| --- | --- | --- | --- |
| 0 | **Comunicación con Claude** (alto riesgo) | Proyecto mínimo instalable de forma manual y por prompt. Servidor local, overlay mínimo, poll para `Monitor`, comando `reply` y skill mínima. El mensaje enviado desde el navegador llega a la sesión de Claude, Claude responde y el overlay reacciona a esa respuesta. Registro de hallazgos de 9 riesgos | Demo en Rupert de punta a punta, latencia medida y veredicto de cada riesgo. Si hay un riesgo bloqueante, se evalúa un canal alternativo antes de seguir |
| 1 | **Núcleo** | Maqueta y sistema de diseño, resolver de ruta y componente propio, preguntas sobre la interfaz con respuesta estructurada, preferencias, tema y orígenes permitidos, `init` con formulario y `remove`, reglas de entrega, loader <1 KB y Pick fluido con atajos | En apps de prueba locales, Pick sobre un botón de Radix y Claude recibe `archivo:línea` y el componente propio |
| 2 | **Ciclo completo y experiencia de uso** | Edición directa, estados sobre el componente, plantillas por tipo, modelo por plantilla, historial, barra movible y `check` | Instalado en Rupert: Pick, prompt, edición, HMR y animación verde; `layout.tsx` queda sin cambios en git |
| 3 | **Multi-pick y adjuntos** | Varios picks en borrador y envío único con todos los cambios (ahorra tokens), estado por pick, adjuntar archivos, captura de pantalla, estilos computados y diálogo de historial con reejecución | Tres picks enviados juntos, resueltos en una pasada, cada uno con su estado |
| 4 | **Más formas de capturar contexto** | Selección de texto y de área, pausa de animaciones, logs opcionales filtrados por prefijo, copiar como markdown, editor de atajos y preset de look de Rupert | Un prompt con área, animación congelada y logs filtrados llega completo; el markdown sirve en otra herramienta |
| 5 | **v1.0** | Modo puente, primitivos reutilizables, `init` para otros frameworks y gestores, publicación en npm, presupuesto de rendimiento en CI, E2E y documentación | Playwright verde con las metas de rendimiento; instalación limpia en un segundo proyecto |

Backlog posterior: reglas de medición (regla, escuadra y transportador), replay de sesión y consola y red completas.

## Pendientes por decidir

- Estrategia de colisión de puertos cuando hay varios proyectos abiertos (el puerto por defecto es 4300).
