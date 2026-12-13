# Proposal

## Why

Para pedidos de estilo ("hazlo más grande", "mismo color que el botón de al lado") Claude adivina los valores leyendo clases de Tailwind o CSS. El navegador ya sabe los valores reales aplicados. Implementa F3.9 (MVP 3, change 2).

## What Changes

- Una plantilla puede pedir los estilos con `styles:` en su encabezado: `true` (un conjunto por defecto) o una lista de propiedades CSS.
- Al enviar con ese tipo, el panel lee del elemento los valores computados de esas propiedades y los manda en `element.styles`. Con varios picks, cada pick usa la lista de su tipo.
- `live.md` dice a Claude que `element.styles` son los valores reales del navegador y que los use antes que adivinar desde las clases.

Fuera de alcance: estilos de los hijos o del padre, diferencias entre estados (hover) y un tipo por defecto con `styles`.

## Capabilities

### Modified Capabilities
- `templates`: campo `styles` y lista en el resumen que lee el panel.
- `event-server`: `element.styles` en el evento.

## Impact

- `common` (esquema del elemento, lista por defecto), `server` (lectura del encabezado), `ui` (lectura de estilos al enviar; pocos bytes), `skills` (`live.md`), `docs/`. Sin dependencias nuevas.
