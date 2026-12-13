# Tasks

## 1. Contrato y servidor

- [x] 1.1 `common`: esquema `attachments` en el pedido y `SavedAttachment` en el evento; verificar límites de cantidad y tamaño
- [x] 1.2 `server`: `saveAttachments` en la carpeta de la entrada, `attachments` en el evento y en `entry.json` / `entry.md`; verificar imagen y archivo, nombre con ruta y continuación
- [x] 1.3 `server`: servir `/capture.js`; `live` no cambia

## 2. Panel

- [x] 2.1 Botón de adjuntar, fichas y límites; adjuntos por pick en el borrador y envío con `pick`
- [x] 2.2 Bundle `capture.js` con `html-to-image`, carga bajo demanda y botón "Capturar"; verificar que no se pide hasta la primera captura

## 3. Claude y cierre

- [x] 3.1 `live.md`; pruebas de navegador (adjunto, captura y guardado); `docs/` y ACCEPTANCE
- [x] 3.2 Tipos, lint, formato, pruebas, pesos (panel y loader) y CLI compilado; tamaño de `capture.js` anotado
