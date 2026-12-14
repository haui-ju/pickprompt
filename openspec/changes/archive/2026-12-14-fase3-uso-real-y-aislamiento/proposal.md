# Proposal

## Why

Al probar con un agente real en una app ajena: en las tandas solo cargaba el primer elemento, los picks en cola no mostraban nada mientras esperaban, el ojo de pines activo se veía como un botón encendido, los nombres de adjuntos largos desbordaban, los tooltips se cortaban o salían lejos de su botón, la ventana de respuesta era baja y fija, y las flechas escritas en el panel pasaban de hoja en la página. Implementa F3.20.

## What Changes

- Tanda: todos los elementos del pedido activo cargan a la vez, cada uno con su número.
- Cola: los pedidos que esperan su turno marcan su elemento con el contorno punteado tenue.
- Ojo de pines: oculto se ve tachado y sin fondo de activo.
- Adjuntos: el nombre largo se corta con puntos suspensivos.
- Tooltips: posición fija dentro de la ventana, pegados a su botón.
- Ventana de respuesta: más alta y movible con su asa.
- La tarjeta de avance sigue visible mientras un pedido corre aunque haya una respuesta abierta.
- El teclado pulsado dentro del panel no llega a la página.

## Capabilities

### Modified Capabilities
- `pick-ui`
- `multi-pick`

## Impact

- `ui` (ElementMark, Tooltip, Dock, Attachments, AnswerPanel, ElementCard, placeNear, isolateKeyboard), pruebas, `docs/`.
