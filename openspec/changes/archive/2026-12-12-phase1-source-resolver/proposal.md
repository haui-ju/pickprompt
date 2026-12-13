# Proposal

## Why

Claude recibe solo la etiqueta y un selector del elemento elegido, así que tiene que buscar en todo el proyecto dónde está. Una prueba en Next 16 y Vite con React 18 y 19 mostró que se puede saber el archivo y la línea exactos, también en componentes de servidor. Implementa F1.8 y F1.9 (fase 1, change 3).

## What Changes

- Carpeta `element-source/` en `ui` (adaptadores por framework) y en `server` (traductores de posición por compilador), que solo comparten dos esquemas de `common`.
- Adaptador de React y traductores para source maps (Vite, Turbopack) y para Next con Webpack.
- El servidor resuelve la ubicación al elegir el elemento (`POST /locate`) y el panel muestra el archivo y la línea.
- El evento que llega a Claude lleva la ubicación, y además el texto y las clases del elemento para buscarlo cuando no la hay.
- La skill indica a Claude que use la ubicación.

Fuera de alcance: adaptadores de Vue, Nuxt, Svelte y Angular (F5.10); marcado al compilar (F5.11); abrir el archivo en el editor (change 3b); mostrar la ruta al pasar el cursor (change 6); orígenes configurables (change 4).

## Capabilities

### New Capabilities
- `source-location`: averiguar en qué archivo y línea del proyecto está un elemento de la página.

### Modified Capabilities
- `overlay-roundtrip`: el envío incluye el texto, las clases y la ubicación.

## Impact

- `common`, `server`, `cli`, `ui`, `skills`, `docs/`.
- Sin dependencias ni paquetes nuevos.
- El overlay pesa 12,5 KB gzip y no debe pasar de 15 KB.
