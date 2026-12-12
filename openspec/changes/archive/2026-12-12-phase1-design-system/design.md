# Design

## Context

Los estilos actuales son una cadena en `ui/src/ui/styles.ts` que se aplica con hojas construidas, para no chocar con una CSP estricta. `App.tsx` mezcla estructura y estado. La referencia visual es `docs/design/mockup.html`, escrita en HTML sin componentes.

## Goals / Non-Goals

**Goals:**
- Que las piezas siguientes de la fase 1 se monten con componentes y variables, sin estilos sueltos.

**Non-Goals:**
- Reproducir toda la maqueta.

## Decisions

**D1. Variables CSS en `:host`.** Dos conjuntos, claro y oscuro, elegidos con `prefers-color-scheme` y con un atributo de tema que el change 4 usará para forzarlo. Alternativa: objetos de estilo en TypeScript, descartada porque pesan más y no permiten retematizar.

**D2. Un archivo por componente** en `ui/src/components/`, cada uno con su CSS como cadena; se reúnen en una sola hoja construida. Sin librerías de componentes ni de estilos.

**D3. Iconos como SVG en línea**, solo los que se usen, con `currentColor`. El logo va también en línea desde `docs/design/logo.svg`, con identificadores propios.

**D4. El campo calcula su alto al escribir.** `field-sizing: content` no está en todos los navegadores.

**D5. La maqueta no se importa.** Se toma como referencia; `DESIGN.md` recoge los valores y manda a partir de ahora.

## Risks / Trade-offs

- [El diseño infla el bundle] → Se mide en cada tarea contra el límite de 15 KB.
- [La app del cliente pisa los estilos] → `:host { all: initial }` y prueba con estilos globales agresivos.
- [El degradado claro baja el contraste del texto blanco] → Se comprueba el contraste y se anota en `DESIGN.md`.
