# Design

## Context

Hoy el evento lleva `tag` y `selector`. La prueba previa (apps temporales, React 18 y 19) mostró qué hay en cada caso:

| Caso | Qué da el elemento | Cómo se traduce |
| --- | --- | --- |
| React 18 | `_debugSource` con archivo y línea | No hace falta |
| React 19, Vite | `_debugStack` con URL compilada | Source map servido por Vite |
| React 19, Next con Turbopack | `_debugStack` con URL o `file:` | Source map por HTTP o en disco |
| Next con Webpack | `webpack-internal:` | Servicio `__nextjs_original-stack-frames` de Next |

El navegador necesitó unos 300 bytes gzip y la traducción tardó entre 0 y 160 ms.

## Goals / Non-Goals

**Goals:** una caja negra con dos entradas, a la que se añade un framework o un compilador creando un archivo.

**Non-Goals:** ver proposal.md.

## Decisions

### Dos ejes separados

El framework dice dónde está el dato en la página; el compilador, cómo traducirlo. Se separan para que un adaptador de Vue reutilice la traducción de Vite.

```
project/locator/src/
  common/
    FrameworkAdapter.ts
    PositionTranslator.ts
    rawFrameSchema.ts
    sourceLocationSchema.ts
  frameworks/
    reactAdapter.ts
  translators/
    sourceMapTranslator.ts
    nextWebpackTranslator.ts
  collectFrames.ts       entrada del navegador
  resolveLocation.ts     entrada del servidor
```

```ts
interface FrameworkAdapter {
  name: string;
  collect: (element: Element) => RawFrame[] | undefined;
}

interface PositionTranslator {
  name: string;
  accepts: (url: string) => boolean;
  translate: (position: Position) => Promise<Position | undefined>;
}
```

Un adaptador es síncrono, sin red ni estado, devuelve `undefined` si el elemento no es suyo y nunca lanza. Un traductor recibe por parámetro cómo leer archivos y direcciones; los límites de seguridad viven en un solo sitio, no en cada uno.

| Decisión | Motivo | Alternativa descartada |
| --- | --- | --- |
| Código propio | 300 bytes en el navegador | `bippy` (MIT): entre 6 y 14 KB gzip con 12,5 ya usados de 15 |
| `SourceMap` de Node | Viene incluido | `source-map` o `@jridgewell/trace-mapping`: dependencia nueva |
| Traducir en el servidor | No engorda el panel y puede leer el disco (componentes de servidor) | En el navegador, como react-grab |
| Paquete propio que no depende de otros | Es la pieza que F5.2 exportará; `common` puede importar sus esquemas | Repartirlo entre `ui` y `server` |
| Detectar en cada elemento | Sirve con monorepos y varias apps, sin configurar | Framework y versión en `config.yaml`: se desfasan |
| Localizar al elegir (`POST /locate`) | El usuario ve si acertó antes de pedir el cambio | Al enviar |

### Ruta dentro del proyecto

Los traductores devuelven rutas de disco o URLs. El servicio las convierte en una ruta relativa a la raíz: comprueba que el archivo existe y está dentro; con una URL busca los archivos cuyo final coincide, sin `node_modules`, y solo lo afirma si hay uno.

### Servidor

`server/src/locate/` con `locate.controller.ts` y `locate.service.ts`.

## Risks / Trade-offs

- [Los datos internos de React no son una API] → pruebas con rastros reales guardados y pruebas de navegador con React 18 y 19; si fallan, queda la búsqueda por texto y clases.
- [El servicio de Next no es público y puede cambiar] → está aislado en un traductor; si no responde, queda el archivo sin línea.
- [El servidor abre lo que indica el navegador] → solo archivos dentro de la raíz y direcciones locales, con límite de tamaño y de tiempo, y con token.
- [Sin probar: monorepos, listas con `map`, componentes con `memo`, Next 15] → casos de prueba en este change.

## Migration Plan

Actualizar el lockfile, añadir `locator` al workspace y a `noExternal` del CLI, y reinstalar en el proyecto de pruebas.

## Open Questions

- Cómo recordará el historial la ubicación: se decidirá con F3; `SourceLocation` ya es un dato serializable.
