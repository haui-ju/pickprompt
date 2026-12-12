# Proposal

## Why

Claude recibe solo la etiqueta y un selector del elemento elegido, así que tiene que buscar en todo el proyecto dónde está. Una prueba en Next 16 y Vite con React 18 y 19 mostró que se puede saber el archivo y la línea exactos, también en componentes de servidor. Implementa F1.8 y F1.9 (fase 1, change 3).

## What Changes

- Paquete nuevo `project/locator/`, sin dependencias del resto del proyecto: adaptadores por framework (navegador) y traductores de posición por compilador (servidor), detrás de dos funciones.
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

- `project/locator` (nuevo), `common`, `server`, `cli`, `ui`, `skills`, `docs/`.
- Sin dependencias nuevas; hay que actualizar el lockfile para que se siga instalando desde GitHub.
- El overlay pesa 12,5 KB gzip y no debe pasar de 15 KB.
