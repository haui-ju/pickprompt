# Design

## Evaluación de la captura

| Opción | Resultado |
| --- | --- |
| `html-to-image` | Elegida: MIT, sin dependencias, clona el nodo con sus estilos y lo pinta vía SVG. Mantenida. |
| `html2canvas` | Descartada: más pesada y más lenta. |
| `getDisplayMedia` | Descartada: pide permiso de pantalla en cada captura. |
| Código propio (clonar a SVG) | Descartada: fuentes, imágenes y pseudo-elementos son justo lo difícil que la librería ya resuelve. |

Va en un tercer bundle IIFE (`capture.js`) que, al cargarse, define `window.__pp.capture(element) → Promise<Blob>`. El panel lo carga con un `<script>` la primera vez que se pulsa "Capturar", con el mismo origen y las mismas reglas que `app.js`, y no hay nada en reposo. Servir `/capture.js` es una línea en el controlador de la interfaz.

## Transporte y guardado

- El pedido lleva `attachments: [{ name, mime, data (base64), pick? }]` (máx. 5; 5 MB cada uno ⇒ ~7 MB de base64). Se eligió JSON sobre multipart para no cambiar el contrato ni el cliente.
- `saveAttachments` (servidor) escribe cada adjunto en `<entrada>/images/` si el tipo MIME es `image/*` y en `<entrada>/files/` si no, con el nombre `N-nombre` (N = orden, prefijo `pickK-` si es de un pick) saneado a `[\w.-]`, 80 caracteres como máximo, sin rutas.
- Se guarda al crear el evento, antes de `history.record`, así la ruta existe cuando Claude recibe el pedido. El evento y la cola guardan solo `{ name, kind, path, pick? }`: los datos base64 no se conservan en memoria.
- Un pedido de continuación (`replyTo`) guarda en la carpeta de su entrada original.

## Panel

- Los adjuntos del pedido en curso viven en `requestStore.attachments`; "Añadir otro" los mueve al borrador del pick y editar un pick los devuelve. Al enviar se aplanan con el número de pick.
- Archivos: `FileReader` → base64. Se rechazan en el panel los que pasan de 5 MB o el sexto, con un mensaje en español.
- La captura entra como un adjunto más (`captura.png`).
