# Design

- **Tooltip:** al anclarlo al borde de un contenedor se fija `left: auto`; con `left` y `right` a la vez y ancho fijo CSS ignora `right`.
- **Brillo:** `background-size: 200%` y desplazamiento final `-200%` equivalen a un periodo exacto del degradado en mosaico.
- **Tarjeta:** `ElementCard` deja de seguir al elemento; el brillo sí lo sigue. Cambio pedido por el usuario sobre la maqueta.
- **Enviar en la lista:** `useCanSendDrafts` compartido con la bandeja.
