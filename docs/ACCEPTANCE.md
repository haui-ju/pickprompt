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
| 8 | Pulsar el botón multi-pick (la mira) y hacer clic en tres elementos; pasar por cada pin y escribir (Normal, Insertar con posición y Preguntar); pulsar Enviar todo | Un solo evento; Claude responde con el bloque `picks`; cada elemento se marca con su número y estado |
| 9 | Un pick imposible de hacer entre varios | Estado general `partial`: el fallido en rojo, los demás en verde, y una sola entrada del historial con los picks numerados |
| 10 | Una plantilla con `styles: true` (o una lista) y un pedido de estilo, como "hazlo más grande" | `element.styles` llega con los valores reales y Claude los usa en vez de adivinar desde las clases |
| 11 | Adjuntar un JSON y una imagen a un pedido y pedirle algo que dependa de ellos | El evento lleva `attachments`; Claude abre los archivos y se nota que los usó |
| 12 | Pulsar "Capturar" en un elemento y pedir un cambio visual | Se descarga `capture.js` solo entonces; la imagen sale en `images/` de la carpeta del historial y Claude la abre |
| 13 | Pulsar Historial, filtrar por tipo y por Fallidos, buscar, abrir una entrada y reejecutar una fallida | `dialogs.js` se descarga solo al pulsar; el evento reejecutado llega con `rerunOf` y Claude ubica el elemento o responde `error`; el resultado queda en el historial |
| 14 | Pulsar el nombre de una imagen adjunta (por ejemplo una captura) | Se abre un diálogo con la imagen sin salir de la página; al cerrarlo, la caja de petición sigue abierta. Capturar un botón vacío sobre una imagen captura el contenedor con la imagen |
| 15 | Con varios picks, abrir la lista ("N picks ▴"): dejar el interruptor en un mensaje para todos, escribir y enviar; luego repetir activando "Un mensaje por elemento" | El evento lleva el mensaje único como `prompt` y los `picks` sin `prompt`; en modo por elemento cada pick lleva el suyo. Al cambiar de modo no se pierde texto (por elemento → único los une con salto de línea; único → por elemento lo pone en el primer elemento) |
| 16 | En la lista, pasar el cursor sobre el origen de un pick y abrir el selector de tipo | El origen muestra archivo:línea o las últimas tres anidaciones; el tooltip trae el camino completo y debajo el HTML; el tipo se despliega; no hay scroll horizontal; al quitar el cursor el tooltip se cierra |

