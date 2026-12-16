# pickprompt — características por MVP

El plan arranca con una **Fase 0** de alto riesgo y sigue con 5 MVPs. Cada característica lleva un identificador (`F{fase}.{n}`) y una descripción de lo que hace. Decisiones basadas en [BENCHMARK.md](BENCHMARK.md) y en el plan de [SOLUTIONS.md](SOLUTIONS.md).

## Principios que aplican a todos los MVPs

| Principio | Qué significa |
| --- | --- |
| Solo desarrollo | Nada se carga ni se ejecuta en producción |
| Rápido y ligero | Loader de 1,9 KB; el overlay se descarga bajo demanda; cero trabajo en reposo |
| Solo localhost | Ninguna llamada a servicios externos y cero telemetría |
| Cero ruido | Sin banners ni avisos en la consola |
| Aislado | El overlay vive en Shadow DOM y no altera el DOM ni los estilos de la app |
| Claude primero | Los prompts llegan a la sesión de Claude Code que esté escuchando |

---

## Fase 0 — Comunicación con Claude (alto riesgo)

**Objetivo:** construir lo mínimo para validar la parte de la que depende todo el proyecto: que un mensaje escrito en el navegador llegue a una sesión de Claude Code, que Claude responda, y que el sistema escuche esa respuesta y haga algo visible con ella. No se busca calidad visual ni funciones extra; se busca certeza de que la comunicación funciona y es confiable.

**Se instala de dos formas** (manual y por prompt) para validar también la instalación.

| ID | Característica | Qué hace |
| --- | --- | --- |
| F0.1 | Esqueleto mínimo del repo | Monorepo pnpm en `project/` con los paquetes `server`, `ui`, `cli`, `common` y la skill, que compilan y se instalan desde GitHub |
| F0.2 | Servidor local mínimo | Proceso Node con HTTP y WebSocket que recibe eventos del navegador, los pone en cola con un identificador y acepta respuestas |
| F0.3 | Overlay mínimo | Script inyectado con un botón que activa Pick básico (clic sobre un elemento: etiqueta y selector), una caja de texto y un botón enviar |
| F0.4 | Poll para Claude | Script que imprime un evento por línea en JSON para que la herramienta `Monitor` de Claude lo reciba, y se re-arma solo al expirar |
| F0.5 | Comando de respuesta | `pickprompt reply <id> <estado> <mensaje>`: lo ejecuta Claude para devolver al servidor "hecho", "error" o una respuesta de texto |
| F0.6 | Respuesta visible en el overlay | El overlay recibe la respuesta en vivo y reacciona: muestra el mensaje y marca el elemento en verde o rojo unos segundos. Prueba que el sistema escucha lo que Claude responde |
| F0.7 | Skill `/pickprompt` mínima | Arranca el `Monitor` con el poll y fija el contrato: por cada evento recibido, Claude responde siempre con `reply` |
| F0.8 | Instalación manual | `pnpm add -D github:haui-ju/pickprompt` y `pnpm pickprompt init`, que inserta una línea en el layout solo en desarrollo |
| F0.9 | Instalación por prompt | Texto de prompt que Claude ejecuta para instalar y dejar listo el proyecto sin pasos manuales |
| F0.10 | Detección de agente conectado | El servidor sabe si hay una sesión de Claude escuchando (latido) y el overlay avisa "sin agente conectado" cuando no la hay |
| F0.11 | Medición del ciclo | Registro de latencia de ida y vuelta (navegador, Claude, navegador) y de eventos perdidos |
| F0.12 | Registro de hallazgos | Documento con el veredicto de cada riesgo de la tabla siguiente |
| F0.13 | Skill con subcomandos | `npx skills add haui-ju/pickprompt --skill pickprompt -a claude-code` instala la skill; `/pickprompt` muestra los subcomandos, `init` prepara el proyecto, `live` levanta el servidor y escucha, y `stop` apaga lo que levantó `live` |

### Riesgos que la fase 0 debe despejar

| # | Riesgo | Qué se verifica |
| --- | --- | --- |
| R1 | Entrega por `Monitor` | Cada línea del poll llega a la sesión sin perder eventos y con latencia aceptable |
| R2 | Re-armado del poll | Al expirar el `Monitor`, se re-arma sin perder los eventos en cola |
| R3 | Fiabilidad de la respuesta | Claude cumple el contrato y llama a `reply` en cada evento |
| R4 | Varias sesiones o ninguna | Qué pasa con dos sesiones escuchando el mismo proyecto o con ninguna |
| R5 | Permisos | El poll y `reply` se ejecutan sin pedir permiso en cada evento |
| R6 | Seguridad y navegador | Orígenes `localhost`, token y CORS entre la app y el servidor |
| R7 | CSP de la app | La política de seguridad de la app no bloquea el script ni la conexión |
| R8 | Reconexión | Si el servidor reinicia o el WebSocket cae, el overlay y el poll se recuperan |
| R9 | Instalación por prompt | Claude instala correctamente en la app Next de prueba (Rupert y otro proyecto quedan aplazados) |

### Criterio de salida

Demostración de punta a punta en la app Next de prueba: instalar por prompt, ejecutar `/pickprompt live`, hacer Pick, escribir "di hola", ver que Claude responde con `reply` y que el overlay muestra la respuesta y marca el elemento. Los nueve riesgos con veredicto (resuelto, mitigado o bloqueante) y la latencia medida.

**Decisión de continuar:** si algún riesgo es bloqueante se detiene el plan y se evalúa un canal alternativo (por ejemplo un servidor MCP local en lugar de `Monitor`) antes de empezar el MVP 1.

---

## MVP 1 — Núcleo

Parte de lo validado en la fase 0: endurece la comunicación y agrega el resolver de fuente.

| ID | Característica | Qué hace |
| --- | --- | --- |
| F1.1 | Servidor endurecido | Reconexión automática del overlay, cola con identificadores y soporte para varias pestañas del navegador a la vez |
| F1.2 | Poll endurecido | Re-armado automático, descubrimiento del servidor y manejo claro de errores para que `Monitor` no se quede mudo |
| F1.3 | Loader optimizado | Script de 1,9 KB como máximo, `async`, que no bloquea el render y descarga el overlay solo al activarlo. Al abrir la página se muestra la barra, con el panel ya cargado. Solo si el usuario la minimiza queda un botón pequeño que respeta el tema elegido: se arrastra manteniendo el clic y con doble clic se abre la barra con Pick activo; la minimización se recuerda en esa pestaña |
| F1.4 | Overlay en Shadow DOM | Interfaz del picker aislada: no choca con Tailwind, MUI ni los estilos de la app |
| F1.5 | Modo Pick | Al activarlo, el cursor resalta el elemento bajo el puntero con su etiqueta |
| F1.6 | Resaltado eficiente | Un único `requestAnimationFrame` mientras se apunta; en reposo sin observadores ni listeners globales, salvo el del teclado para el atajo de Pick |
| F1.7 | Barra de prompt | Campo de texto junto al elemento seleccionado para escribir qué cambiar y enviarlo. Todo campo que escribe al agente es de varias líneas: crece hasta un alto máximo y luego tiene scroll; `Enter` envía y `Shift + Enter` salta de línea |
| F1.8 | Resolver ruta y componente propio | Del elemento llega al archivo y línea del **componente del proyecto más cercano**, saltando marcos de librerías (Radix, MUI, etc.). Va detrás de una interfaz de adaptadores que detectan solos qué framework hay en cada elemento, sin configurarlo; el resultado indica su precisión. En la fase 1 solo existe el de React |
| F1.9 | Doble estrategia de fuente | Usa los dos mecanismos internos de React (`_debugSource` y `_debugStack`) y, si fallan, busca clases y texto en el código |
| F1.10 | Atajos de teclado | `Alt + P` enciende y apaga Pick; no usa ⌘C ni Ctrl+C. Cada acción y su atajo se definen en `.pickprompt/shortcuts.yaml` |
| F1.11 | Cero telemetría | Sin envío de datos ni de rutas a ningún servicio externo |
| F1.12 | Sin banners | No imprime mensajes de arranque ni avisos de versión en la consola |
| F1.14 | `remove` | Quita esa línea y deja el proyecto como estaba |
| F1.15 | Preferencias del usuario | `.pickprompt/config.yaml` con las preferencias del proyecto (puerto, entrega de pendientes); sustituye a `config.json`. La carpeta `.pickprompt/` se comparte por git; `init` ignora solo `session.json` (contiene la clave del servidor), `history/` y `hooks.log`, y corrige la línea `.pickprompt/` que dejó la fase 0 |
| F1.16 | Entrega de pendientes configurable | `deliverQueued`, desactivado por defecto: sin oyente, el envío se rechaza con "sin agente conectado" en lugar de ejecutarse más tarde. Un margen corto cubre el re-armado de la escucha |
| F1.21 | Sin límite de tiempo | Un prompt no expira mientras Claude siga escuchando; sustituye al límite de 60 s de la fase 0 y no es configurable. Si la escucha se pierde y no vuelve, o el servidor se apaga, el prompt queda como `interrupted`. El panel muestra el pedido interrumpido y permite reintentarlo |
| F1.22 | Origen de la app | El servidor (puerto 4300) solo entrega el token y acepta peticiones del navegador desde la lista `origins` de `config.yaml`. La decisión es del usuario: `http://localhost:*` permite cualquier puerto local y `*` permite cualquier origen, incluidas webs de internet; con `*` activo, `serve` avisa al arrancar. Si la app usa otro, el aviso dice cuál añadir |
| F1.23 | `init` con formulario | `/pickprompt init` pregunta en un formulario (o una tabla si no lo hay), en este orden y con una opción recomendada: raíz de la app donde va el script, dirección o direcciones de la app (van a `origins`), puerto de pickprompt (4300, o el siguiente libre si está ocupado) y condición de desarrollo. La última es obligatoria: recomienda la propia del framework (`NODE_ENV`, `import.meta.env.DEV`…), permite indicar otra variable con su valor o dejar que el usuario inserte la línea él mismo. No lee archivos `.env` y nunca carga en producción. No continúa sin respuesta. La pregunta del gestor de paquetes llega con F5.9. Pregunta además si añadir en `.claude/settings.local.json` las reglas de permiso de `serve`, `stats`, `poll`, `reply` y `activity`, y solo las añade con un "sí"; sin ellas, fuera del modo automático cada respuesta pide aprobación. Si la app está dentro de un monorepo, `init` dice en qué carpeta abrir la sesión de Claude Code, las reglas de permiso van en el `.claude/settings.local.json` de la app, y `live`, `stop` y `history` buscan `.pickprompt/` hacia abajo cuando la carpeta actual no lo tiene y piden abrir la sesión allí |
| F1.26 | Maqueta de la interfaz | Página HTML sin lógica que muestra cómo se verá pickprompt (botón, resaltado, barra de prompt, respuestas y estados) y, marcados como "más adelante", el multi-pick y el historial. Se ajusta con el usuario hasta que la aprueba. Incluye el selector de tipo de cambio (F2.24) |
| F1.27 | Sistema de diseño | `docs/DESIGN.md` con colores, tipografía y espaciados, y los componentes reutilizables del overlay sacados de la maqueta aprobada: botón, selector segmentado, campo, texto, casilla, selector múltiple, tarjeta, diálogo, desplegable, plegable, aviso, toast, tooltip, indicador de carga, capa de resaltado, chip, insignia, punto de estado, pin, tecla, fila, bloque de código, tabla, estado vacío, separador, icono y logo. Comparten los tonos y variantes. El logo es `docs/design/logo.svg` (un cursor haciendo clic); es el icono del botón Pick y el del botón de reposo; el multi-pick usa la mira |
| F1.28 | Tema claro u oscuro | `theme` en `config.yaml`: `system` (por defecto, sigue al sistema), `dark` o `light`. Un botón de la barra lo cambia y lo guarda en `config.yaml`. Los dos temas usan el mismo color principal, un degradado de azul, violeta, fucsia y rosa (`#3b82f6`, `#7c3aed`, `#d946ef`, `#fb7185`); solo cambian fondo y texto |
| F1.29 | Servidor apagado | El panel distingue "Servidor apagado" (rojo) de "Sin agente" (ámbar), porque se arreglan distinto, y se reconecta solo |
| F1.30 | Pedidos en cola | Si se envía otro pedido mientras Claude trabaja, el panel lo muestra "en cola", con cuántos hay, y permite quitarlo. Los pedidos se entregan de uno en uno; el usuario puede dejar de esperar el que está en curso, para que uno sin respuesta no bloquee la cola |
| F1.31 | Elegir debajo de una capa | Con Pick activo, `Tab` aparta lo que está encima bajo el puntero y deja elegir lo de debajo, hasta dos niveles; el siguiente `Tab` o salir de esa zona lo restaura. Lo apartado se ve punteado y la etiqueta indica el nivel. No modifica la app |
| F1.32 | Elegir deshabilitados y sin eventos de puntero | Con Pick activo se pueden elegir los elementos deshabilitados (que el navegador no deja pulsar) y los que tienen `pointer-events: none` dentro del elemento que recibe el clic |
| F1.33 | Panel usable sobre modales de la app | Con un diálogo, popover o menú abierto en la app, el panel sigue recibiendo clics, escritura y `Alt + P` sin cerrarlo ni perder el foco. El panel y el botón minimizado se dibujan en la capa superior del navegador (`popover`), por encima de cualquier `z-index` de la app. Además se aísla el panel: sus pulsaciones, teclas y cambios de foco no llegan a la página. Con un `<dialog>` abierto con `showModal`, que deja inerte todo lo de fuera, el panel se coloca dentro mientras esté abierto. El `Escape` usado en el panel o para cancelar un Pick no cierra el de la app. No depende de ninguna librería; se comprueba con MUI, Radix, shadcn y `<dialog>` en la app de pruebas |

---

## MVP 2 — Ciclo completo y experiencia de uso

| ID | Característica | Qué hace |
| --- | --- | --- |
| F2.1 | Canal directo al agente | El prompt llega a la sesión de Claude que ejecutó `/pickprompt live`, sin copiar ni pegar (la base se valida en la fase 0; aquí se completa con el contexto del F2.3) |
| F2.2 | Edición directa | Un prompt equivale a una edición del código; sin variantes ni envoltorios en el DOM. Adelantada al MVP 1: es lo que hace el modo Normal |
| F2.3 | Contexto enviado en cada prompt | Selector, ruta, componente propio, archivo y línea, y el texto del usuario |
| F2.4 | Respuesta de vuelta al overlay | El panel muestra "hecho", la respuesta de Claude si fue una pregunta, o el error. Claude la envía completa con `reply`, que admite varias líneas; no se muestra el texto del chat |
| F2.5 | Velo de carga sobre el componente | Mientras Claude trabaja, el elemento seleccionado muestra un fondo con animación de carga |
| F2.6 | Estado de error en rojo | Si falla, el elemento se tiñe de rojo unos segundos y la barra explica el motivo |
| F2.7 | Estado de éxito en verde | Al terminar bien, el elemento se tiñe de verde unos segundos y desaparece |
| F2.8 | Mover la barra | Se arrastra desde su asa para que no estorbe. Ni la barra ni el botón de reposo pueden salirse de la ventana, tampoco al cambiar su tamaño. Adelantada al MVP 1 |
| F2.9 | Posición recordada | La barra reaparece donde la dejaste, por proyecto. Adelantada al MVP 1 |
| F2.10 | Skill `/pickprompt` | Comando para Claude Code con `init`, `live`, `stop` y `history`; define cómo trabaja el agente |
| F2.11 | Lectura de reglas del proyecto | La skill obliga a leer `CLAUDE.md` y `.claude/rules/` antes de editar |
| F2.12 | Línea de instalación fija | La línea inyectada no cambia entre sesiones; el layout no queda modificado en git |
| F2.13 | Token negociado al conectar | El overlay obtiene su credencial al conectarse, y solo desde los orígenes permitidos (F1.22) |
| F2.14 | Puerto configurable por proyecto | Adelantada al MVP 1 dentro de F1.23: cada proyecto usa su puerto (`port` en `config.yaml`) y la línea inyectada lo refleja |
| F2.15 | `check` | Verifica la instalación y falla si detecta el script en un build de producción |
| F2.16 | Instalación desde GitHub | `pnpm add -D github:haui-ju/pickprompt` más `init`, o pidiéndoselo a Claude con un prompt. Hecha en la fase 0 |
| F2.17 | Criterios de calidad de Frontman | Lista de cinco preguntas para decir que el ciclo funciona: reproduce el estado, identifica el elemento, inspecciona estilos, mapea a código mantenible, un revisor puede verificarlo |
| F2.18 | Historial de prompts | El servidor guarda una carpeta por prompt en `.pickprompt/history/<AAAAMMDD>-<HHMM>-<id>/` con `entry.json` (los datos, única fuente) y `entry.md` (la vista para leer, generada desde el JSON), que incluyen prompt, enlace de la página (sin parámetros), ruta, etiqueta, selector, texto visible del elemento, estado, fecha y hora con segundos, tiempo de respuesta y, si es un reintento, el id original. Los rechazados y fallidos también quedan. No guarda HTML, parámetros de la URL, cookies ni valores de formularios. Cada pick guarda además `source`, el archivo y línea donde vive el elemento (F1.8), y la entrada lista aparte todos los archivos modificados, aunque el panel muestre solo cuatro. Al arrancar, el servidor marca como `interrupted` las entradas que quedaron a medias. La entrada guarda también el tipo de cambio (F2.22). Guarda la respuesta completa de Claude, tal como se vio en el panel, con sus pasos y el tiempo que tardó; en las preguntas, también cada repregunta y su respuesta, en la misma entrada. Claude responde en bloques Markdown y el servidor los convierte a una lista de bloques tipados en `entry.json`; el panel pinta desde ahí |
| F2.19 | Detalle aportado por Claude | `reply` admite datos breves que se añaden al historial: resumen, motivo del fallo y una tabla de archivo cambiado y qué cambió en él, sin gastar tokens de más. No se registran tokens consumidos |
| F2.20 | Consultar el historial | `/pickprompt history` es el único subcomando del historial. Sin nada más muestra una tabla de lo que se puede pedir, con ejemplos; con una frase en lenguaje normal ("cuándo cambié el botón Deploy", "los que fallaron", "los últimos") busca en los archivos sin leerlos todos |
| F2.21 | Limpiar el historial | Desde `history`, en lenguaje normal ("borra lo de más de 10 días", "borra todo"): dice cuántos se borrarán, pide confirmación y lo hace un comando del CLI. También se puede borrar la carpeta a mano. `history.retentionDays` en `config.yaml` es nulo por defecto (nunca se borra); con un número, el servidor borra lo más antiguo al arrancar y una vez al día |
| F2.22 | Plantillas por tipo de cambio | Un `.md` por tipo en `.pickprompt/templates/`, con `name`, `icon`, `default` y `order` al inicio; el nombre del archivo es la clave. La plantilla del tipo elegido viaja con cada prompt. `init` crea `standard.md` (Normal, por defecto: hacer el cambio) y `ask.md` (Preguntar: no modificar archivos, explicar o proponer) si no existen, y nunca sobrescribe. `icon` es uno de diez nombres fijos (`edit`, `ask`, `style`, `text`, `a11y`, `bug`, `layout`, `data`, `speed`, `insert`); la interfaz solo incluye esos diez dibujos. Si falta o no existe, se usa `edit`. La plantilla define además cómo responder: qué bloques usar, en qué orden y con qué límites. `ask.md` fija este orden, con unas 150 palabras como máximo: título, conclusión en una frase, tabla (hasta 6 filas), explicación (hasta 3 líneas), detalle plegado (endpoint o código, hasta 10 líneas) y archivos (hasta 4); se omite lo que no aplique. `standard.md`: una frase con el resultado y la tabla de archivos cambiados. `init` crea también `insert.md` (Insertar): reutiliza componentes y estilos vecinos y no inventa datos |
| F2.23 | Reglas comunes | `.pickprompt/templates/common.md` se aplica a todos los cambios, sea cual sea el tipo; es un nombre reservado y no aparece como tipo. `init` lo crea si no existe. Incluye la regla de no inventar datos, endpoints ni textos (F2.31) |
| F2.24 | Selector de tipo en la interfaz | La barra de prompt muestra los tipos que encuentre en la carpeta, con el de por defecto ya marcado; añadir un archivo añade una opción |
| F2.25 | Preguntar sobre la interfaz | Con el tipo Preguntar, Claude responde sin modificar nada y con estructura: qué es, de dónde sale el dato (endpoint, archivo), cómo se calcula y los archivos implicados. Se muestra en un panel en el que se puede seguir preguntando. Adelantada al MVP 1: llega con dos tipos fijos, Normal y Preguntar; los tipos propios vienen con F2.22 |
| F2.26 | Abrir en el editor | Cada archivo de una respuesta es un enlace que abre el editor en esa línea. Lo hace el servidor, solo para rutas dentro del proyecto. Adelantada al MVP 1 |
| F2.27 | Formato de las respuestas | La respuesta llega completa al final y se pinta con componentes propios: títulos, listas, tablas y código con botón de copiar. Sin librerías de Markdown pesadas ni diagramas. Los bloques que la interfaz sabe pintar son: conclusión, sección, tabla, código, endpoint con extracto, archivos, pregunta y aviso. Se escriben en Markdown, de modo que un bloque mal escrito se ve como texto. De datos grandes se muestra solo un extracto, con cuántos hay en total, y la interfaz recorta por su cuenta lo que exceda. Adelantada al MVP 1, salvo el bloque de pregunta, que llega con F2.31 |
| F2.28 | Modelo por plantilla | Una plantilla puede indicar `model`; ese pedido se delega a un subagente con ese modelo. Sin `model` responde la sesión, que es lo más rápido |
| F2.29 | Actividad en vivo | Mientras Claude trabaja, el panel muestra qué está leyendo, buscando o editando y el tiempo transcurrido, mediante hooks declarados en la skill y sin gastar tokens. Solo en la conversación que escucha. Adelantada: construida en el MVP 1 con `phase1-live-activity` |
| F2.30 | Posición al insertar | Con el tipo Insertar, el panel ofrece cinco botones con icono y tooltip (Arriba, Abajo, Izquierda, Derecha, Centro) y marca en la página dónde irá. Es opcional: sin elegir ninguno, Claude lo deduce de lo escrito, y si no está claro pregunta (F2.31). Pulsar el elegido lo quita |
| F2.31 | Preguntar lo que falta | Si para cumplir un pedido falta un dato que no está en el código, Claude no lo inventa: responde con una pregunta, opciones y una recomendada, y espera. Se contesta desde el mismo panel. La pregunta se escribe en un bloque `question`: una o dos frases y de 2 a 4 líneas `- opción \| qué hará`, la primera recomendada; el campo libre siempre está. `reply` usa el estado `question`, que deja el pedido abierto hasta la respuesta, y todo queda en la misma entrada del historial |
| F2.32 | Aviso de aprobación pendiente | Cuando Claude espera que el usuario apruebe algo en el editor, el panel lo dice, con lo que pide, en lugar de parecer colgado. Se detecta con un hook de Claude Code; hay que comprobarlo |
| F2.33 | Actividad de comandos y subagentes | El panel muestra los comandos Bash aunque no traigan descripción (recortados) y avisa cuando un subagente trabaja, con su modelo; sus herramientas internas no se pueden recibir |

---

## MVP 3 — Multi-pick y adjuntos

| ID | Característica | Qué hace |
| --- | --- | --- |
| F3.1 | Multi-pick | Puedes hacer Pick en varios lugares de la página dentro de la misma sesión. Un botón de la barra, junto a Pick, deja el modo pick activo y marca cada elemento con un pin numerado; un botón de ojo muestra u oculta los pines, pasar por un pin abre la caja de ese pick, y una bandeja sobre la barra abre la lista editable, vacía o envía todo (como en la maqueta) |
| F3.2 | Picks numerados con su propia instrucción | "Pick 1: editar X", "Pick 2: editar Y"; cada uno lleva su texto. Cada pick tiene su propio tipo de cambio (F2.22), que arranca con el de por defecto; al pasar el cursor sobre su número se abre la barra para escribirlo o cambiar el tipo |
| F3.3 | Lista de picks en borrador | Los picks se acumulan en la barra sin enviarse; puedes editar, reordenar o quitar cada uno antes de enviar |
| F3.4 | Envío único | Un botón "Enviar" manda todos los picks juntos en **un solo evento**, para que Claude lea el contexto del proyecto una vez y se gasten menos tokens |
| F3.5 | Estado por pick | Tras el envío, cada pick muestra su propio indicador (pendiente, en curso, hecho o error) según lo que Claude va reportando. El historial guarda una sola entrada por envío, con cada pick numerado (elemento, instrucción y estado) y el estado general `partial` si unos salen bien y otros fallan |
| F3.6 | Picks sobre el mismo elemento | Como Claude recibe todos juntos, ve el conjunto y puede combinar cambios que tocan el mismo elemento en una sola edición |
| F3.7 | Adjuntar archivos | Puedes adjuntar archivos e imágenes a un prompt. Se guardan en `images/` o `files/` dentro de la carpeta del historial |
| F3.8 | Captura de pantalla del elemento | Opción para adjuntar una imagen de lo seleccionado, cargada solo al pedirla. Se guarda en `images/` dentro de la carpeta del historial |
| F3.9 | Estilos computados | Envía los valores reales aplicados por el navegador (color, padding, tamaño de fuente, etc.) cuando la plantilla del tipo lo pide |
| F3.12 | Diálogo de historial | El overlay muestra el historial de cambios y permite reejecutar a mano los que fallaron. Los datos le llegan del servidor, por páginas y solo al abrir el diálogo. Al reejecutar, Claude localiza el elemento en el código actual; si ya no existe o hay varios posibles, responde con error sin cambiar nada. Al abrir una entrada se vuelve a ver la respuesta en el mismo panel, sin preguntar otra vez. Se filtra por tipo con un desplegable de selección múltiple, con una opción por cada plantilla de la carpeta, además de fallidos y búsqueda por texto. Una entrada de multi-pick aparece en el filtro de cualquiera de sus tipos |
| F3.13 | Origen abreviado con tooltip | En la lista de picks y en la caja, el origen del elemento muestra el archivo y la línea si se encontraron; si no, las tres últimas anidaciones HTML. Al pasar el cursor sale un tooltip de ancho máximo con el camino completo como cabecera y el HTML del elemento debajo; solo hay un tooltip abierto y se cierra al perder el cursor el elemento y el propio tooltip |
| F3.15 | El tipo sigue al mensaje | El mismo interruptor "Un mensaje por elemento" decide también el tipo: con un mensaje para todos hay un solo tipo (el más repetido entre los picks al pasar a único y, si empatan, el primero); con un mensaje por elemento hay un tipo por elemento, y al pasar a esa opción todos conservan el tipo común. Los picks nuevos heredan el tipo común. El mensaje único y el tipo único se escriben al pie de la lista, con el foco en el mensaje |
| F3.16 | Uso del multi-pick | Al activar el multi-pick la lista de picks se abre sola. Vaciar o enviar borra también el mensaje único. La caja de un pick trae al pie los interruptores de mensaje y de tipo; con tipo único el tipo elegido vale para todos. La bandeja usa un chevron en lugar de un triángulo de texto. La lista y la caja de un pick se mueven con un asa, como la barra, y no se salen de la ventana. El asa de la barra queda centrada |
| F3.17 | Avisos y envío en la lista | La tarjeta de avance y resultado de un pedido sale junto al elemento (desde la validación de la fase 4) y los avisos tipo toast, en la esquina superior izquierda de la ventana. El brillo de carga se repite sin saltos. El botón de enviar también está en el pie de la lista de picks. El tooltip del origen en la lista sale a la izquierda del panel |
| F3.18 | Tipo y posición por pick | Con un mensaje por elemento el evento lleva, en cada pick, su mensaje, tipo y posición; en la lista, un pick de tipo Insertar muestra el selector de posición. La skill explica a Claude cómo leer un evento con mensaje único |
| F3.19 | Enviar en cola | Con un mensaje por elemento, un interruptor permite enviar los picks en cola: un evento por pick, en orden, cada uno como un pedido independiente (con su cola, sus marcas, su historial y su reintento). La respuesta de cada pick se ve en la tarjeta de resultado, sin ventana de respuesta ni "Seguir preguntando". Apagado (por defecto) se envía la tanda completa en un solo evento. El botón de enviar dice "Enviar tanda completa" o "Enviar en cola" según el modo. En la lista, el campo de cada pick se ve como una caja rellena para distinguirlo del texto. Si un envío falla se detiene y se conservan los picks; solo está disponible con un mensaje por elemento |
| F3.20 | Cargando visible en tandas y colas | En una tanda cargan a la vez todos los elementos del pedido, cada uno con su número. En una cola, el elemento que se atiende carga y los que esperan su turno se ven con el contorno punteado tenue (estado `aside`), que desaparece al llegarles el turno. Los tooltips normales se posicionan con `fixed` y se mantienen dentro de la ventana, sin cortarse con el panel. La ventana de respuesta es alta y se mueve con su asa; la tarjeta de avance sigue visible mientras haya un pedido corriendo aunque haya una respuesta abierta; el teclado pulsado dentro del panel no llega a los atajos de la página |
| F3.21 | Respuesta de la tanda | La respuesta a una tanda (un solo evento con todos los picks) abre la misma ventana de respuesta que un pick normal: movible, con "Seguir preguntando", junto a la caja que engloba todos los picks, y sin perder las marcas numeradas de cada uno. Seguir preguntando envía un pedido normal encadenado a la tanda (`replyTo`), anclado al primer pick; Claude lo recibe en su misma sesión y ve la tanda entera. El flujo está en `docs/design/multipick-flow.md` |
| F3.22 | Popups arrastrables | La caja de envío, la lista de picks, la ventana de respuesta y la tarjeta de avance y resultado se arrastran desde su asa sin salirse de la ventana. La posición se conserva mientras el popup muestre lo mismo y vuelve a su sitio cuando pasa a otro elemento. La tarjeta gana el asa arriba |
| F3.14 | Mensaje único o por elemento | En el multi-pick, un interruptor elige entre un solo mensaje para todos los elementos (por defecto) o un mensaje por elemento. Al pasar de por elemento a único los mensajes se unen con saltos de línea; al pasar de único a por elemento el mensaje queda en el primer elemento. Con mensaje único el evento lleva el mensaje en `prompt` y los `picks` sin texto propio |

---

## MVP 4 — Más formas de capturar contexto

| ID | Característica | Qué hace |
| --- | --- | --- |
| F4.1 | Selección de texto | En Pick, arrastras sobre un texto: el pick lleva el fragmento exacto (`element.selection`) y el elemento que lo contiene; se subraya en la página y el compositor muestra `texto` y la cita. Un clic sin arrastre sigue siendo el pick del elemento |
| F4.2 | Selección de área | Botón del dock (maqueta: «Área»): arrastras un rectángulo sobre la página para dar feedback de espaciado entre elementos; el pick lleva las medidas y los elementos que cruza (hasta 10, los exteriores), con el contenedor más pequeño como `element`. Se dibuja punteado con `W × H px`, el chip dice `área W×H` y el origen «N elementos · archivo». Esc o pulsar de nuevo el botón cancelan; el clic no llega a la página. Todo el dibujo vive en el bundle `selection` |
| F4.3 | Pausar animaciones | Botón del dock que congela transiciones y animaciones CSS para señalar un fotograma concreto; vuelve a pulsarse para reanudar. Congela también las que ya corren y las que empiecen después, sin tocar las del panel; un toast breve avisa del estado. Vive en el bundle `pause` |
| F4.4 | Logs opcionales | Un botón del compositor habilita adjuntar al prompt los logs de consola del navegador (solo los del cliente, nunca los del servidor). Se recogen desde que carga la página, con una memoria acotada: el cargador parchea `console` (últimas 200 entradas de hasta 500 caracteres), única excepción a «cero trabajo en reposo». El botón del compositor muestra la fila «Logs · prefijo»; el evento lleva `logs` (hasta 50, de nivel `log`/`info`/`warn`/`error`/`debug`). Se conservan al reintentar; multi-pick queda fuera |
| F4.5 | Filtro de logs por prefijo | Solo se envían los logs cuyo texto empieza con el prefijo que elijas (todos si está vacío); el usuario decide qué sale |
| F4.6 | Copiar como markdown | Botón del compositor que copia el contexto como markdown para pegarlo en otra herramienta: elemento y origen, selector, selección (texto o área), mensaje y logs adjuntos. Un toast con vista previa avisa y no envía ni cierra el compositor. Vive en el bundle `markdown` |
| F4.7 | Editor de atajos | Los atajos ya se configuran en `shortcuts.yaml` (F1.10); aquí se pueden cambiar desde el diálogo «Atajos» del dock (Pick, Apartar capa, Área `Alt+S`, Pausa `Alt+A`, Markdown `Alt+M`; Enter y Esc son fijos): pulsas la combinación de una fila, se guarda en `shortcuts.yaml` y aplica al instante; una combinación reservada o repetida se rechaza con su motivo. «Restablecer» vuelve a los valores por defecto |
| F4.8 | Preset de look de Rupert | Variables de CSS y tema con los tokens `rpx-*` para que el overlay luzca como el producto. Se activa con `look: rupert` en `.pickprompt/config.yaml`; usa la paleta de la maqueta hasta mapear los tokens `rpx-*` reales (un solo archivo, `looks.ts`) |
| F4.9 | Look retemable | Cualquier proyecto puede definir su propio tema mediante variables CSS: `.pickprompt/theme.css` (hasta 20 KB) se aplica al panel tras los tokens y puede redefinir cualquier `--pickprompt-*`; también sirve `[data-pickprompt] { --pickprompt-accent: … }` desde el CSS de la página |

---

## MVP 5 — v1.0

| ID | Característica | Qué hace |
| --- | --- | --- |
| F5.1 | Modo puente | El overlay entrega los eventos a cualquier agente que lea el poll; el primero y principal sigue siendo Claude. Para agentes que no vigilan un proceso continuo, `pickprompt bridge -- <comando>` escucha, ejecuta el comando con cada pedido y envía su salida como respuesta |
| F5.2 | Primitivos reutilizables | Exporta las piezas internas como librería para crear otros looks: `pickprompt/primitives` (describir el elemento, su selector y sus marcos de origen, en el navegador) y `pickprompt/source` (de esos marcos al archivo y línea, en Node) |
| F5.3 | Presupuesto de rendimiento en CI | Pruebas automáticas: loader 1,9 KB gzip como máximo, panel 31,7 KB gzip como máximo, 0 ms de long task en reposo, resaltado a 60 fps |
| F5.4 | Pruebas E2E | Playwright cubre Pick, prompt, multi-pick, adjuntos y estados visuales sobre `project/examples/app/` y `project/examples/more/` |
| F5.5 | Documentación | README, protocolo de eventos, guía de instalación y de atajos |
| F5.6 | Publicación en npm | El paquete se publica ya compilado, con versión fija y hash de integridad, con Changesets y GitHub Actions: se instala sin compilar ni autorizar scripts |
| F5.7 | Instalación limpia en un segundo proyecto | Verificación de que funciona fuera de Rupert |
| F5.8 | `init` por framework | Detecta el proyecto e inserta la carga del overlay solo en desarrollo en el archivo correcto: Next (App y Pages Router), React Router y Remix, Gatsby, Create React App, Vue CLI, webpack y Parcel, cualquier proyecto Vite (vanilla, React, Vue, Svelte, Solid, Preact, Lit), Qwik, SolidStart, SvelteKit, Astro, Nuxt, Angular, HTML plano y backends que sirven con Vite (Laravel). En monorepos (Turborepo, Nx y workspaces) lista las apps y prepara la elegida. `pickprompt detect` muestra lo que encontró. Si no reconoce el proyecto, muestra la línea y cómo añadirla a mano. Añadir un framework es añadir una entrada a una tabla |
| F5.9 | Cualquier gestor de paquetes | Detecta pnpm, npm, yarn o bun por el `packageManager` y el lockfile, y la skill usa sus comandos. Instalar no exige tener pnpm (con F5.6) |
| F5.10 | Adaptadores de fuente por framework | Vue y Nuxt, Svelte y Angular resuelven archivo y componente tras la misma interfaz que React (F1.8). Lo que no da archivo ni línea cae en la búsqueda por texto y clases |
| F5.11 | Marcado opcional al compilar | Plugin que el usuario puede añadir a su compilador para escribir archivo y línea en cada elemento; si está, se usa antes que cualquier adaptador y da la posición exacta. Solo en desarrollo |
| F5.12 | Entorno de desarrollo | `pnpm dev` en `project/` reconstruye el overlay al guardar y levanta el servidor, una app Next.js de pruebas (`examples/app`) y un agente simulado, sin instalar nada en otro proyecto; Playwright prueba la interfaz contra ese entorno. `examples/more/` queda fuera de git para pruebas de otros frameworks |

---

## Backlog posterior a la v1

| ID | Característica | Qué hace |
| --- | --- | --- |
| FB.1 | Reglas de medición | Regla larga, escuadra y transportador para medir distancias, ángulos y alineaciones sobre la interfaz |
| FB.2 | Replay de sesión | Línea de tiempo con los prompts enviados y los archivos que Claude tocó. Marcada como idea; sin compromiso de entrega |
| FB.3 | Consola y red completas | Enviar errores de consola y peticiones fallidas al agente, más allá del filtro por prefijo del MVP 4 |
| FB.4 | Plugin de bundler opcional | Mejora de precisión al compilar, nunca como base. Baja prioridad |

---

## Descartado

| Idea | Motivo |
| --- | --- |
| Plugin de bundler como base | Se rompe con cada bundler nuevo |
| Depender solo de `_debugSource` | React 19 lo retiró |
| Copiar código de Agentation o Stagewise | Licencias que impiden reutilizarlo |
| Login, cuenta o telemetría | Contradice "solo localhost" |
| Convertirse en IDE o agente propio | Nuestro agente ya es Claude |
| Recortar contexto sin opción | Cada plantilla dice cuánto contexto necesita (F2.22) |
| Modos de detalle Compacto, Estándar y Forense | Las plantillas por tipo cubren lo mismo; dos selectores confunden |
| Extensión de Chrome | La línea inyectada basta |
| Texto de Claude en vivo (hook `MessageDisplay`) | En el editor llega de golpe al terminar, colaba charla del chat y duplicaba la respuesta |
| Streamdown u otra librería de Markdown completa | Pesa unas 20 veces más que todo pickprompt |
| Deshacer un cambio desde la interfaz | Demasiado complejo para lo que aporta; se revierte con git |
| Registrar tokens consumidos | No hay forma fiable de obtenerlos por prompt |

## Decisiones tomadas

| Tema | Decisión | Motivo |
| --- | --- | --- |
| Envío del multi-pick (F3.3 a F3.6) | Un solo envío con N cambios | Ahorra tokens: Claude lee el contexto y las reglas del proyecto una vez y ve todos los cambios juntos |
| Respuesta de Claude | Una sola vez, completa, por `reply` | Gasta menos y no mezcla la charla del chat |
| `.pickprompt/` en git | Se comparte; se ignoran `history/` y `session.json` | El equipo comparte plantillas, atajos y configuración |
| Código del servidor | Controlador y servicio, como NestJS sin decoradores | Fácil de leer sin añadir un framework |
