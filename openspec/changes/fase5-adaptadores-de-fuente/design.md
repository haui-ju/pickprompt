## Context

`collectFrames` recorre una lista de adaptadores con un único `reactAdapter`. Cada adaptador devuelve marcos `{ component, location | stack }` y el servidor elige el primero que no es de librería y comprueba que el archivo exista. Comprobado en apps reales: Vue pone `__vueParentComponent` con `type.__file`; Svelte pone `__svelte_meta.loc` (línea desde 1); Angular expone `window.ng` y `ɵcmp.debugInfo.filePath`.

## Goals / Non-Goals

**Goals:** archivo (y línea cuando la haya) en Vue, Svelte y Angular; marca exacta opcional.

**Non-Goals:** cambiar el servidor o el protocolo; marcar en webpack, SWC o Angular; Solid, Qwik y Astro.

## Decisions

**Un adaptador por framework** tras la interfaz `FrameworkAdapter`, síncrono y sin red. No se tocan el servidor ni los esquemas: `location` sin línea ya da precisión de archivo.

**Angular sin línea.** `debugInfo.lineNumber` es la de la clase; declararla como la del elemento sería afirmar algo falso.

**Marca solo en el propio elemento.** Con la marca del ancestro, un botón de librería daría una línea menos precisa que la que ya da su framework.

**Plugin solo para Vite**, que cubre React, Vue, Solid y Preact en desarrollo. Svelte ya da la línea. `apply: 'serve'` lo deja fuera del build.

**Parsers.** `@babel/parser` para JSX y TSX (JavaScript puro, mantenido; `oxc-parser` es nativo y complica la instalación). Para Vue se usa `vue/compiler-sfc` del propio proyecto, sin dependencia nueva. El atributo se inserta en la misma línea, así las líneas no cambian.

**Peso.** Los adaptadores van dentro del panel: cargarlos bajo demanda volvería asíncrono el nombre del componente al pasar el puntero. Se mide y, si pasa del límite, se pregunta.

## Risks / Trade-offs

- [Son internos de cada framework y pueden cambiar] → cada adaptador devuelve `undefined` si no encuentra lo esperado y queda la búsqueda por texto y clases.
- [Un renderizador propio con etiquetas en minúscula (react-three-fiber) puede rechazar el atributo] → el plugin es opcional y se documenta.
- [Sin mapa de fuente tras el plugin se desplazan las columnas] → las líneas no cambian, que es lo que se usa.
