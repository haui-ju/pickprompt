# Proposal

## Why

Algunos pedidos se explican mejor con una imagen (una captura de cómo se ve, un diseño de referencia) o un archivo (un JSON de ejemplo). Hoy el panel solo manda texto. Implementa F3.7 y F3.8 (MVP 3, change 3).

## What Changes

- **Adjuntar.** El compositor tiene un botón para adjuntar archivos e imágenes (hasta 5 por pedido, 5 MB cada uno) y un botón para capturar el elemento elegido. Los adjuntos se ven como fichas que se pueden quitar y viajan con el pedido; con multi-pick, cada uno se asocia a su pick.
- **Captura bajo demanda.** La captura usa `html-to-image`, pero en un archivo aparte, `capture.js`, que el servidor sirve y el panel solo descarga al pulsar "Capturar" la primera vez. El panel y el loader no cambian de peso por la librería.
- **Se guardan en el historial.** El servidor guarda los adjuntos en `images/` o `files/` dentro de la carpeta de la entrada, antes de entregar el pedido, y el evento que lee Claude lleva `attachments` con la ruta de cada uno (relativa a la raíz del proyecto) para que los abra.
- **Claude.** `live.md` explica `attachments`: abrir cada imagen y archivo antes de actuar.

Fuera de alcance: arrastrar y soltar o pegar desde el portapapeles, captura de la página completa o de un área (MVP 4) y mostrar los adjuntos en el diálogo de historial (change 4).

## Capabilities

### New Capabilities
- `attachments`: adjuntar archivos y capturas a un pedido.

### Modified Capabilities
- `history`: carpeta con `images/` y `files/` y lista de adjuntos en la entrada.

## Impact

- `common` (esquemas), `server` (guardado, `/capture.js`), `ui` (botones y fichas en el panel; la captura en un bundle aparte), `skills` (`live.md`), `docs/`. Dependencia nueva solo para el bundle de captura: `html-to-image` (MIT, sin dependencias).
- El panel (24,7 KB gzip) casi no tiene margen: la interfaz de adjuntos se escribe mínima y se mide; si no cabe, se avisa en lugar de subir el tope en silencio.
