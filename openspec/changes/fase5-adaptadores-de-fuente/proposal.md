## Why

El archivo y la línea solo se resuelven con React (`FrameworkAdapter` tiene un único adaptador). En Vue, Svelte o Angular Claude tiene que buscar por texto y clases.

## What Changes

- Adaptadores para Vue y Nuxt, Svelte y Angular tras la misma interfaz que React. Lo que no da archivo ni línea cae en la búsqueda por texto y clases.
- Plugin opcional de compilación que escribe archivo y línea en cada elemento, solo en desarrollo; si está, se usa antes que cualquier adaptador.

Features: F5.10, F5.11.

Orden: 2 de 6. Después de `fase5-frameworks-y-gestores`, para probar cada adaptador en un proyecto instalado con `init`.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `element-source`: adaptadores y marcado al compilar.

## Impact

`ui/src/lib/element-source/`, `server/src/element-source/` y apps de prueba por framework.

## Por decidir antes de las specs

- Para qué compiladores se hace el plugin (Vite, webpack, SWC).
- Si los adaptadores van en el panel o se cargan bajo demanda: el panel tiene 22 bytes libres (32042 de 32064).
