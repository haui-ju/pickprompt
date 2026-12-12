# Benchmark de soluciones similares

Fecha: 2026-12-11. Estrellas, licencias y fechas de GitHub consultadas el mismo día con `gh`. Las páginas de varios proveedores comparan sus propios productos: sus "debilidades" de los rivales son marketing y están marcadas como tal. Las cifras de velocidad ("2× más rápido", "3× más rápido") son de los propios autores y no las verificamos.

## Resumen

| Herramienta | Qué es | Licencia | ⭐ | Último push | Cómo llega al agente |
| --- | --- | --- | --- | --- | --- |
| [react-grab](https://github.com/aidenybai/react-grab) | Hover + ⌘C copia el elemento con su pila de componentes y `archivo:línea:col` | MIT | 7.769 | 2026-11-23 | Portapapeles (pegas tú) |
| [Stagewise](https://github.com/stagewise-io/stagewise) | Barra inyectada por un proxy (puerto 3100); hoy es un IDE agéntico propio | AGPL-3.0 | 6.836 | 2026-12-11 | Agente propio o puente a un agente del IDE |
| [Onlook](https://github.com/onlook-dev/onlook) | Editor visual tipo Figma que escribe código real | Apache-2.0 | 28.269 | 2026-12-11 | Agente propio |
| [code-inspector](https://github.com/zh-lx/code-inspector) | Plugin de bundler: atributos en compilación y clic abre el editor | MIT | 3.053 | 2026-10-13 | Abre el editor |
| [click-to-component](https://github.com/ericclemmons/click-to-component) | Clic en componente abre el editor | MIT | 2.348 | 2025-09-23 | Abre el editor |
| [LocatorJS](https://github.com/infi-pc/locatorjs) | Extensión + plugin; clic abre el editor | MIT | 1.830 | 2026-11-01 | Abre el editor |
| [ProjectVisBug](https://github.com/GoogleChromeLabs/ProjectVisBug) | Edición visual de estilos en la página (herramienta de diseño en el navegador) | Apache-2.0 | 5.763 | 2026-08-03 | Ninguno (no habla con agentes) |
| Agentation | Anotar elementos; salida con selector y niveles de detalle | PolyForm Shield (código disponible, no copiable) | n/d | n/d | Markdown o MCP de dos vías |
| Vibe Annotations | Extensión de Chrome + MCP local; pines y comentarios | Código disponible | n/d | n/d | MCP o markdown |
| Frontman | Middleware del servidor de desarrollo + MCP | Apache-2.0 / AGPL (según la fuente) | ~150 | n/d | MCP |
| Cursor Design Mode | Clic en el panel del navegador de Cursor | Propietario | n/d | n/d | Agente de Cursor |
| Tidewave | Capa MCP con acceso a runtime y base de datos | Mixto | n/d | n/d | MCP |
| Chrome DevTools MCP | DOM, consola y red del navegador vía MCP | Apache (según fuente) | n/d | n/d | MCP |

## Lo bueno y lo malo, por herramienta

### react-grab (la referencia más cercana)

**Bueno**
- Una sola línea de instalación (`npx grab@latest init`) y un `<script>` condicionado a desarrollo en Next o un `import()` dinámico en Vite.
- Salida compacta: etiqueta del elemento + componente + `archivo:línea:col`.
- Expone su motor como `react-grab/primitives` (hit testing, contexto de fuente, congelar la página, portapapeles, abrir editor) para que construyas tu propia interfaz.
- Resuelve la fibra de React con [bippy](https://github.com/aidenybai/bippy) (MIT, ⭐1.438). Su descripción oficial es "hack into react internals".

**Malo (issues reales abiertos)**
- Contexto pobre al seleccionar dentro de librerías: con Radix la pila solo muestra `PopperAnchor`, `PopoverTrigger`… y no el componente propio que lo usa (#358, #267). El autor recorta a propósito por tokens y los usuarios dicen que no compensa.
- El atajo ⌘C / Ctrl+C choca con la copia nativa y falla de forma intermitente (#525); hay que parchearlo con un listener propio.
- Ruido: un banner de arranque inunda los logs de Vite en cada recarga (#638) y el aviso de versión molesta (#293).
- Privacidad: el respaldo de "abrir archivo" envía rutas locales a `react-grab.com` y la telemetría no está documentada (#632).
- Un `RangeError: Maximum call stack size exceeded` en el bundle global (#633).
- Pide fuente preferida de `_debugSource` cuando la pila del propietario apunta a código generado o virtual (#417): señal de fragilidad con React 19.
- Los PRs externos están desactivados tras un susto de cadena de suministro (#417): hay que tratar la seguridad del paquete como parte del producto.
- Peticiones recurrentes de usuarios: captura de pantalla junto al elemento (#439), selección de texto y acumular varias selecciones en una lista (#317), mejoras para sesiones largas de revisión/UAT (#319), posición configurable de la barra (#550), "Agentic asks are pretty slow" (#298), la función Style se eliminó en v0.2.0 (#631).

### Stagewise

**Bueno**
- La UX más pulida de la categoría según varios comparativos.
- Modo puente: el navegador elige el elemento y otro agente (el del IDE) ejecuta la edición.
- Proxy en el puerto 3100 que inyecta la barra sin tocar el código de la app.

**Malo**
- AGPL-3.0: no se puede reutilizar código en proyectos propios sin heredar la licencia.
- Login por OAuth, ~10 prompts al día en el plan gratis y sin BYOK (según una fuente de un competidor).
- Deriva de alcance: de barra de herramientas a navegador de desarrollo e IDE completo. Los issues abiertos hoy son sobre shells de Windows, edición múltiple y proveedores de IA, no sobre la selección de elementos.

### code-inspector y plugins de compilación

**Bueno:** funciona con muchos frameworks porque marca los nodos al compilar; MIT.

**Malo (issues abiertos):** la inyección falla con bundlers nuevos (#584 Next 16 + Turbopack, #594 Vite que inyecta un `<script>` vacío), no resuelve alias como `@/` (#478), incluye dependencias viejas dentro de su `dist` que `npm audit` no ve (#593).

### click-to-component, LocatorJS y similares

- Dependen de `_debugSource`, que React 19 dejó de usar a favor de `_debugStack` (issue [facebook/react#29092](https://github.com/facebook/react/issues/29092), cerrado como "no planeado"). click-to-component no se actualiza desde 2025-09. Es la lección más importante del benchmark: el resolver de fuente tiene que sobrevivir a cambios internos de React.

### Agentation y Vibe Annotations (anotación)

**Bueno**
- Agentation: salida graduada de **Compacto** (selector + nota) a **Forense** (todos los estilos computados); pausa las animaciones CSS para anotar fotogramas intermedios; selección de texto y de área para feedback de espaciado; MCP de dos vías (el agente reconoce, pregunta o marca como resuelto).
- Vibe Annotations: pines y comentarios por elemento, un solo instalador para todos los proyectos, y **respaldo en markdown pegable** cuando no hay MCP.

**Malo:** Agentation es solo React, con licencia que impide copiar código. Vibe Annotations depende de una extensión de Chrome.

### Onlook, Frontman, Cursor, Tidewave (otras categorías)

- **Onlook** es un editor visual completo (⭐28 mil): potente pero otro producto; puede ejecutarse en un sandbox que no ve tu middleware ni variables de entorno (según un comparativo).
- **Frontman** pone el middleware dentro del servidor de desarrollo y expone contexto de cliente y de servidor (rutas, grafo de módulos, logs) por MCP. Auto-reportado: su mapeo de fuente se rompe con librerías muy abstractas.
- **Cursor Design Mode** envía elemento, componente, pila, estilos computados y captura de pantalla (solo dentro de Cursor).
- **Tidewave** expone evaluación en runtime y consultas a base de datos como herramientas MCP.

## Qué dice la gente (patrones repetidos)

1. "El contexto que llega al agente es insuficiente o genérico" (react-grab #358, #267).
2. "No me hagas pegar a mano: quiero que llegue solo al agente" (las herramientas de portapapeles dependen del usuario; las de MCP lo resuelven).
3. "Quiero captura de pantalla con el elemento" (react-grab #439; Cursor y Agentation ya la dan).
4. "Quiero seleccionar varios elementos y acumularlos" (react-grab #317, #319).
5. Rechazo al ruido y a la telemetría: banners en consola, avisos de versión, datos enviados fuera (react-grab #638, #293, #632).
6. Las herramientas atadas a un IDE o a un login generan fricción (Stagewise, Cursor).
7. Los plugins de bundler se rompen con cada bundler nuevo (code-inspector #584, #594).

## Extracto: qué implementar después (priorizado)

La columna "Dónde encaja" usa la numeración final de [FEATURES.md](FEATURES.md): Fase 0 (comunicación con Claude) y MVPs 1 a 5.

| # | Idea | Origen | Dónde encaja |
| --- | --- | --- | --- |
| 1 | Resolver el **componente propio más cercano**, saltándose marcos de librerías (Radix, MUI, etc.), y devolver siempre `archivo:línea` del código del proyecto | react-grab #358, #267 | MVP 1 |
| 2 | Fibra de React por tiempo de ejecución con **doble estrategia** (`_debugSource` y `_debugStack`/source maps) y respaldo por búsqueda en código; pruebas por versión de React | React #29092, react-grab #417, click-to-component | Fase 0 y MVP 1 |
| 3 | **Cero telemetría** y cero llamadas externas; solo `localhost`. Sin banners en consola (un solo `console.info` opcional) | react-grab #632, #638 | MVP 1 |
| 4 | Atajo propio (no secuestrar ⌘C); configurable | react-grab #525 | MVP 1 |
| 5 | Canal directo al agente (no portapapeles), con respuesta de vuelta al overlay | Agentation MCP de dos vías | Fase 0 y MVP 2 |
| 6 | La skill obliga a leer `CLAUDE.md`, `AGENTS.md` y reglas del proyecto antes de editar | Modeinspect | MVP 2 |
| 7 | Captura de pantalla del elemento adjunta al prompt | Cursor, react-grab #439 | MVP 3 |
| 8 | **Selección múltiple** acumulada en un solo prompt y selección de texto o de área | react-grab #317, Agentation | MVP 3 (múltiple) y MVP 4 (texto y área) |
| 9 | Niveles de detalle en la salida: Compacto, Estándar, Forense (estilos computados) | Agentation | Sustituido por las plantillas por tipo (MVP 2) y los estilos computados (MVP 3) |
| 10 | Pausar animaciones para anotar un fotograma concreto | Agentation | MVP 4 |
| 11 | Respaldo "copiar como markdown" cuando no hay agente conectado | Vibe Annotations | MVP 4 |
| 12 | Posición de la barra configurable y recordada | react-grab #550 | MVP 2 |
| 13 | Exponer el motor de selección como **primitivos** reutilizables (`pickprompt/primitives`) para construir otros looks | react-grab primitives | MVP 5 |
| 14 | Modo puente: un overlay, varios agentes (cualquiera que lea el poll) | Stagewise | MVP 5 |
| 15 | Complementar con consola y red del navegador (por MCP o integrado) | Chrome DevTools MCP, Frontman | MVP 4 (logs con prefijo) y después de v1 |
| 16 | Replay de sesión: lista de prompts enviados y archivos tocados | Readout | Después de v1 |
| 17 | Lista de comprobación de calidad de Frontman como criterios de aceptación: ¿reproduce el estado de la vista?, ¿identifica el elemento correcto?, ¿inspecciona estilos?, ¿mapea a código mantenible?, ¿puede un revisor verificarlo? | Frontman | Criterios de MVP 2 y 4 |

## Qué no hacer

| Decisión | Motivo |
| --- | --- |
| Plugin de bundler como base | Se rompe con cada bundler nuevo (code-inspector #584, #594). Usar tiempo de ejecución y dejar el plugin como mejora opcional |
| Depender de `_debugSource` solamente | React 19 lo retiró |
| Copiar código de Agentation (PolyForm Shield) o de Stagewise (AGPL) | Licencias que impiden reutilizarlo. Solo tomar ideas |
| Telemetría, login o cuenta | Los usuarios lo rechazan y rompe "solo localhost" |
| Convertirlo en IDE o agente propio | Es la deriva de Stagewise; nuestro agente ya es Claude |
| Recortar el contexto para ahorrar tokens sin opción | Genera quejas (react-grab #358); mejor niveles de detalle |
| Aceptar dependencias sin revisar | Hay incidentes de cadena de suministro (react-grab desactivó PRs por ello); fijar versiones y auditar |

## Lecturas recomendadas para entender cómo lo hicieron

| Qué | Para qué | Enlace |
| --- | --- | --- |
| README y código de react-grab | Instalación, formato de salida, primitivos | [github.com/aidenybai/react-grab](https://github.com/aidenybai/react-grab) |
| DeepWiki de react-grab | Mapa de la arquitectura | [deepwiki.com/aidenybai/react-grab](https://deepwiki.com/aidenybai/react-grab) |
| bippy | Cómo acceder a la fibra de React de forma segura | [github.com/aidenybai/bippy](https://github.com/aidenybai/bippy) |
| Issue de React sobre `_debugSource` | Por qué rompió a los inspectores | [facebook/react#29092](https://github.com/facebook/react/issues/29092) |
| Guía de Better Stack sobre react-grab | Uso real con agentes | [betterstack.com](https://betterstack.com/community/guides/scaling-nodejs/react-grab-ai/) |
| code-inspector | Estrategia de plugin de bundler y sus fallos | [github.com/zh-lx/code-inspector](https://github.com/zh-lx/code-inspector) |
| ProjectVisBug | Referencia de UX de herramientas visuales en el navegador | [github.com/GoogleChromeLabs/ProjectVisBug](https://github.com/GoogleChromeLabs/ProjectVisBug) |
| Frontman: "browser-aware AI coding tools" | Lista de criterios de evaluación | [frontman.sh](https://frontman.sh/blog/what-are-browser-aware-ai-coding-tools/) |
| Comparativo en DEV | Panorama del mercado (autor vinculado a Frontman) | [dev.to](https://dev.to/bluehotdog/ai-coding-tools-that-actually-see-your-browser-2026-2hoc) |
| Comparativo de herramientas de diseño con agentes | Panorama de Figma MCP, Penpot, pen.dev (autor vinculado a Modeinspect) | [modeinspect.com](https://modeinspect.com/blog/design-tools-for-ai-coding-agents) |
| Agentation y Readout | Niveles de detalle y replay de sesión | [tonylee.im](https://tonylee.im/en/blog/two-tools-every-claude-code-user-needs-agentation-readout/) |
| Benchmark de Vibe Annotations | Pines, MCP local y respaldo en markdown (página del proveedor) | [vibe-annotations.com](https://www.vibe-annotations.com/docs/benchmark) |

## Límites de este benchmark

- No encontramos críticas independientes (hilos de Hacker News, reseñas técnicas) de ninguna herramienta; lo "malo" de react-grab y code-inspector sale de sus issues de GitHub.
- No probamos las herramientas: las conclusiones salen de documentación, issues y comparativos.
- No cubrimos LocatorJS ni click-to-component más allá de su estado de mantenimiento.
