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

- `source-location`: adaptadores de Vue, Svelte y Angular, y marcado al compilar.
- `ui-components`, `code-architecture` y `overlay-roundtrip`: límite del panel 32448.

## Impact

- `ui/src/lib/element-source/`, `cli/src/vite/` (entrada `pickprompt/vite`), `package.json` de la raíz (`exports` y `@babel/parser`), skill e `INSTALL.md`.
- Peso: el panel pasa de 32042 a 32417 bytes; el usuario aprobó subir el límite de 32064 a 32448.
