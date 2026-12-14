# Design

- **Cargando en tandas:** `ElementMark` pinta un `loading` por cada pick del pedido en vivo; los pedidos en `queue.waiting` usan el estado `aside` ya existente, sin estilos nuevos.
- **Tooltips:** pasan a `position: fixed`. Algunos contenedores del panel cambian el bloque contenedor de `fixed`, así que se mide el origen real con el tooltip en `0,0` y se descuenta.
- **Teclado:** `isolateKeyboard` detiene `keydown`, `keyup` y `keypress` en el anfitrión (fase de burbuja); los atajos propios usan captura y no se afectan. No cubre atajos de la página en captura sobre `window`.
- **Respuesta:** `placeNear` recibe una altura mínima propia (480) para elegir lado; el alto máximo sube a 720.
- **Tarjeta:** se oculta con la respuesta abierta solo si no hay un pedido corriendo.
