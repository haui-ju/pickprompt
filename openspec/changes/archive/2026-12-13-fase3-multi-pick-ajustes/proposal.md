# Proposal

## Why

Al probar el multi-pick salieron cuatro problemas: la lista de picks tiene scroll horizontal por los selectores largos, el desplegable de tipo no se despliega dentro de ella, los tooltips se quedan abiertos tras un clic y no hay forma de escribir un solo mensaje para muchos elementos. Implementa F3.13 y F3.14 (MVP 3, change 6) y corrige F1.27 (tooltip).

## What Changes

- **Origen abreviado** (F3.13): archivo y línea si se encontraron; si no, las tres últimas anidaciones del selector. Tooltip de ancho máximo con el camino completo de cabecera y el HTML debajo. Se usa en la lista de picks y en la caja de petición.
- **Tooltip:** se muestra solo mientras el cursor está sobre el elemento o sobre el propio tooltip (o con foco de teclado); ya no queda abierto tras un clic.
- **Lista de picks:** sin scroll horizontal; el desplegable de tipo se abre sobre el panel en lugar de quedar recortado.
- **Mensaje único o por elemento** (F3.14): interruptor en la lista. Por defecto un mensaje para todos; al cambiar de modo no se pierde texto. Con mensaje único el evento lleva el mensaje en `prompt` y los `picks` sin texto propio (el `prompt` de cada pick pasa a ser opcional).

## Capabilities

### Modified Capabilities
- `multi-pick`: mensaje único o por elemento; origen abreviado.
- `ui-components`: comportamiento del tooltip.

## Impact

- `common` (`pickSchema`), `server` (historial acepta picks sin texto), `ui` (tooltip, origen, lista, almacén de borradores, envío), `skills` (`live.md`), `docs/`.
