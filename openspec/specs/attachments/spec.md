# attachments Specification

## Purpose

Adjuntar archivos, imágenes y capturas del elemento a un pedido, guardarlos en el historial y entregarlos a Claude por ruta.

## Requirements

### Requirement: Adjuntar archivos e imágenes
El panel MUST permitir adjuntar al pedido hasta 5 archivos o imágenes de hasta 5 MB cada uno, mostrarlos como fichas que se pueden quitar y enviarlos con el pedido. Con multi-pick, cada adjunto MUST quedar asociado a su pick.

#### Scenario: Adjuntar un archivo
- **WHEN** el usuario elige un archivo y envía el pedido
- **THEN** el evento lleva el adjunto con su nombre y tipo

#### Scenario: Quitar un adjunto
- **WHEN** el usuario quita una ficha antes de enviar
- **THEN** ese adjunto no viaja

#### Scenario: Demasiado grande o demasiados
- **WHEN** el archivo pasa de 5 MB o ya hay 5 adjuntos
- **THEN** el panel no lo añade y dice el motivo

#### Scenario: Adjuntos por pick
- **WHEN** el pick 2 de un envío múltiple tiene un adjunto
- **THEN** ese adjunto llega con `pick: 2`

### Requirement: Captura del elemento bajo demanda
El panel MUST ofrecer capturar una imagen del elemento elegido y adjuntarla. La librería de captura MUST descargarse solo la primera vez que se pide, y MUST NOT cargarse en reposo ni con el panel.

#### Scenario: Primera captura
- **WHEN** el usuario pulsa "Capturar" por primera vez
- **THEN** el panel descarga `capture.js`, captura el elemento y lo adjunta como imagen

#### Scenario: Sin captura
- **WHEN** el usuario nunca pulsa "Capturar"
- **THEN** `capture.js` no se pide al servidor

#### Scenario: Captura imposible
- **WHEN** la captura falla
- **THEN** el panel lo dice y el pedido puede enviarse sin ella

### Requirement: Guardado y entrega de los adjuntos
El servidor MUST aceptar hasta 5 adjuntos de hasta 5 MB por pedido, guardarlos antes de entregar el pedido en `images/` (tipo `image/*`) o `files/` dentro de la carpeta de la entrada, con nombres saneados, y MUST pasar a Claude, en `attachments`, el nombre, el tipo (`image` o `file`) y la ruta de cada uno, relativa a la raíz del proyecto, sin sus datos.

#### Scenario: Imagen y archivo
- **WHEN** llega un pedido con un PNG y un JSON
- **THEN** el PNG queda en `images/`, el JSON en `files/`, y el evento lista ambas rutas

#### Scenario: Nombre con ruta
- **WHEN** un adjunto se llama `../../etc/x.txt`
- **THEN** se guarda con un nombre saneado dentro de la carpeta de la entrada

#### Scenario: Límites
- **WHEN** el pedido trae más de 5 adjuntos, o uno de más de 5 MB
- **THEN** el servidor lo rechaza como inválido

#### Scenario: Servir la captura
- **WHEN** se pide `/capture.js`
- **THEN** el servidor devuelve el bundle de captura
