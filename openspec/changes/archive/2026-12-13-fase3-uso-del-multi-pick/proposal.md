# Proposal

## Why

Al usar el multi-pick quedaron detalles: Vaciar dejaba el mensaje escrito, la caja de un pick no mostraba los interruptores, la lista no se abría sola, el triángulo de la bandeja no era claro, los paneles no se podían mover y el asa de la barra no quedaba centrada. Implementa F3.16.

## What Changes

- Vaciar y enviar borran también el mensaje único.
- La caja de un pick trae al pie los interruptores de mensaje y de tipo; con tipo único el tipo elegido vale para todos.
- La lista se abre al activar el multi-pick, con un texto de ayuda si no hay picks.
- La bandeja usa un chevron.
- La lista y la caja de un pick se mueven con un asa y no se salen de la ventana.
- El asa de la barra se centra.

## Capabilities

### Modified Capabilities
- `multi-pick`

## Impact

- `ui` (almacenes, lista, caja, bandeja, asa), pruebas, `docs/`.
