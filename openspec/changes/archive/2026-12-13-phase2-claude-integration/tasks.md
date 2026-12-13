# Tasks

## 1. Aprobación pendiente

- [x] 1.1 Declarar en la skill los hooks de aprobación, convertirlos en una actividad de espera en `pickprompt activity` y anotar su tipo y mensaje en `hooks.log`; verificar con cargas de ejemplo de permiso de edición, de comando, un aviso de inactividad y servidor apagado
- [x] 1.2 Llevar `waiting` por la actividad hasta el panel y el historial; verificar que se muestra lo que se pide, que lo retira el siguiente paso o la respuesta y que queda en los pasos del historial

## 2. Modelo por plantilla

- [x] 2.1 Añadir `model` a la línea de `poll` desde la plantilla; verificar con y sin `model` y una plantilla editada entre dos pedidos
- [ ] 2.2 Ordenar en `references/live.md` delegar al subagente con ese modelo y responder desde la sesión; verificar en la app de pruebas con una plantilla con `model`

## 3. Comprobación

- [x] 3.1 Actualizar `docs/`; tipos, lint, formato, pruebas unitarias y de navegador, pesos y el CLI compilado
