# Aceptación del MVP 2

Dos partes: las cinco preguntas de calidad (F2.17), que dicen si el ciclo funciona, y la lista de validación manual con una sesión real de Claude.

## Las cinco preguntas

| # | Pregunta | Cómo se comprueba |
| --- | --- | --- |
| 1 | ¿Reproduce el estado de la vista? | El evento lleva la página (`page`) y el elemento; el estado se reproduce abriendo esa página y la marca del panel; `mvp2.spec.ts` verifica el evento recibido por el agente |
| 2 | ¿Identifica el elemento correcto? | El pick marca el elemento y el evento trae etiqueta, selector, texto, clases y fuente; pruebas de `examples/basic` (pick e inserción con posición) |
| 3 | ¿Inspecciona los estilos? | El evento trae las clases y la fuente del elemento, y la plantilla de estilos manda a Claude a leer esos archivos; la plantilla se verifica en `server/templates` |
| 4 | ¿Mapea a código mantenible? | La respuesta lista los archivos cambiados y la fuente se resuelve por source map o `data-*`; pruebas de `server/answer` y del traductor |
| 5 | ¿Un revisor puede verificarlo? | El historial guarda `entry.json` y `entry.md` por conversación; `mvp2.spec.ts` (historial) y `pickprompt history` |

Además, `pickprompt check` garantiza que nada del overlay llega a producción.

## Validación automática

```bash
pnpm -r typecheck && pnpm -r test
pnpm --filter basic exec playwright test
node project/cli/dist/index.js check
```

## Validación manual con Claude real

| # | Qué probar | Resultado esperado |
| --- | --- | --- |
| 1 | `pickprompt history` y `history clear` | Lista las conversaciones, busca por texto y pide confirmación antes de borrar |
| 2 | Pedir a Claude algo que requiera permiso | El panel muestra "esperando aprobación" y `hooks.log` registra el evento |
| 3 | Comprobar si dispara `PermissionRequest` o `Notification` | Al menos uno llega al panel |
| 4 | Un subagente que trabaja | El panel muestra "Subagente (modelo): descripción" mientras trabaja |
| 4b | Comandos Bash sin descripción | El panel muestra el comando recortado |
| 5 | Plantilla con `model` en el encabezado | Claude delega en un subagente con ese modelo |
| 6 | Tipo "Preguntar" con una pregunta de opciones | El panel muestra las opciones y la respuesta llega como evento con `replyTo` |
| 7 | Tipo "Insertar" con una posición | El cambio aparece en el lado elegido del elemento |
| 8 | Pulsar el botón multi-pick (la mira) y hacer clic en tres elementos; pasar por cada pin y escribir (Normal, Insertar con posición y Preguntar); pulsar Enviar tanda completa | Un solo evento; Claude responde con el bloque `picks`; cada elemento se marca con su número y estado |
| 9 | Un pick imposible de hacer entre varios | Estado general `partial`: el fallido en rojo, los demás en verde, y una sola entrada del historial con los picks numerados |
| 10 | Una plantilla con `styles: true` (o una lista) y un pedido de estilo, como "hazlo más grande" | `element.styles` llega con los valores reales y Claude los usa en vez de adivinar desde las clases |
| 11 | Adjuntar un JSON y una imagen a un pedido y pedirle algo que dependa de ellos | El evento lleva `attachments`; Claude abre los archivos y se nota que los usó |
| 12 | Pulsar "Capturar" en un elemento y pedir un cambio visual | Se descarga `capture.js` solo entonces; la imagen sale en `images/` de la carpeta del historial y Claude la abre |
| 13 | Pulsar Historial, filtrar por tipo y por Fallidos, buscar, abrir una entrada y reejecutar una fallida | `dialogs.js` se descarga solo al pulsar; el evento reejecutado llega con `rerunOf` y Claude ubica el elemento o responde `error`; el resultado queda en el historial |
| 14 | Pulsar el nombre de una imagen adjunta (por ejemplo una captura) | Se abre un diálogo con la imagen sin salir de la página; al cerrarlo, la caja de petición sigue abierta. Capturar un botón vacío sobre una imagen captura el contenedor con la imagen |
| 15 | Con varios picks, abrir la lista ("N picks ▴"): dejar el interruptor en un mensaje para todos, escribir y enviar; luego repetir activando "Un mensaje por elemento" | El evento lleva el mensaje único como `prompt` y los `picks` sin `prompt`; en modo por elemento cada pick lleva el suyo. Al cambiar de modo no se pierde texto (por elemento → único los une con salto de línea; único → por elemento lo pone en el primer elemento) |
| 16 | En la lista, pasar el cursor sobre el origen de un pick y abrir el selector de tipo | El origen muestra archivo:línea o las últimas tres anidaciones; el tooltip trae el camino completo y debajo el HTML; el tipo se despliega; no hay scroll horizontal; al quitar el cursor el tooltip se cierra |
| 17 | Abrir la página de la app, minimizar la barra y recargar | Al abrir la página la barra sale extendida; al minimizar queda un botón que respeta el tema (oscuro u claro) y al recargar sigue minimizado |
| 18 | Con Pick activo, hacer clic en un botón deshabilitado y en uno con `pointer-events: none` | Se abre la caja de petición para ese elemento |
| 19 | En el multi-pick abrir la lista: el mensaje está al pie con el foco; activar "Un mensaje por elemento" y volver a apagarlo | Con mensaje único hay un solo tipo al pie (el más repetido, o el primero si empatan); con un mensaje por elemento cada pick muestra su tipo y conserva el que tenía |
| 20 | Activar el multi-pick, elegir tres elementos, escribir en uno y pulsar Vaciar; arrastrar la lista y la caja de un pick por su asa | La lista aparece sola; tras Vaciar el mensaje no reaparece; la caja de un pick trae los interruptores al pie; ambos paneles se mueven y no se salen de la ventana |
| 21 | Enviar un pedido y ver la tarjeta de avance y el brillo de carga en bucle; abrir la lista de picks y pasar el cursor sobre un origen | La tarjeta está arriba a la izquierda; el brillo no da un salto al reiniciar; en la lista hay un botón de enviar al lado del mensaje y el tooltip sale a la izquierda del panel pegado a su fila |
| 22 | Con un mensaje por elemento, poner un pick en Preguntar y otro en Insertar con posición Derecha, y enviar todo junto | El evento trae un pick por elemento con su mensaje, tipo y posición; Claude trata cada uno según su tipo y reporta cada pick |
| 23 | Con un mensaje por elemento, activar "Enviar en cola" y enviar tres picks | Se ven tres pedidos, "En cola 2 de 3"; Claude los atiende en orden, cada uno como un pick normal, con su propia respuesta e historial; el interruptor no aparece con mensaje único |
| 24 | Enviar una tanda de tres picks y, aparte, una cola de tres picks, con un agente lento | En la tanda cargan los tres elementos a la vez, con su número; en la cola carga uno por vez, los que esperan se ven punteados y los terminados quedan en hecho; los tooltips del pie de la lista no se cortan |
| 25 | Abrir una respuesta, moverla con su asa y escribir flechas izquierda y derecha en cualquier campo del panel | La ventana es alta y se mueve; la página de fondo no reacciona al teclado ni pierde el pick; con una cola, la tarjeta de avance sigue visible |
| 26 | En Pick, arrastrar sobre parte de un texto y enviar «hazlo más corto» | Se subraya solo el fragmento, el compositor muestra `texto` y la cita, y Claude cambia solo ese fragmento; un clic simple sigue señalando el elemento completo |
| 27 | En el dock pulsar «Área», arrastrar un rectángulo sobre dos botones y pedir «más espacio entre ellos» | Se dibuja punteado con `W × H px`, el compositor muestra `área W×H` y «2 elementos · archivo», y Claude ajusta el espaciado de esos elementos; Esc cancela el modo |
| 28 | En el dock pulsar «Pausar animaciones» con algo animado en pantalla, hacer Pick sobre el elemento y luego «Reanudar» | Todo se queda quieto, un toast avisa y se cierra solo, el Pick funciona sobre el fotograma congelado y al reanudar todo vuelve a moverse |
| 29 | En un pick activar «Adjuntar logs del navegador», poner el prefijo de tus `console.log` (p. ej. `app:`) y pedir «¿por qué falla esto?» | La fila «Logs · prefijo» aparece, Claude cita solo los mensajes con ese prefijo (incluidos los anteriores a abrir el panel) y la consola de la página sigue mostrando todo |
| 30 | En un pick escribir un mensaje, pulsar «Copiar como markdown» y pegar en un editor | Se pega un `## Pedido` con elemento, selector y mensaje (y logs si estaban activos), aparece el aviso con vista previa y el compositor sigue abierto sin enviar |
| 31 | En el dock abrir «Atajos», cambiar Pick a otra combinación y usarla sin recargar; probar una repetida; «Restablecer» | La nueva combinación enciende Pick, la repetida se rechaza con su motivo, `.pickprompt/shortcuts.yaml` cambia y «Restablecer» deja los valores por defecto |
| 32 | Con la barra abierta pulsar `Alt+S` y `Alt+A`; con un pick abierto pulsar `Alt+M` | Entra el modo área, se pausan las animaciones y se copia el markdown del pedido |
| 33 | Poner `look: rupert` en `.pickprompt/config.yaml` y, aparte, un `.pickprompt/theme.css` con `:host { --pickprompt-accent: #e11d48 }`; reiniciar `/pickprompt live` | El panel cambia a la paleta verde de Rupert, o al acento propio con el `theme.css` |
