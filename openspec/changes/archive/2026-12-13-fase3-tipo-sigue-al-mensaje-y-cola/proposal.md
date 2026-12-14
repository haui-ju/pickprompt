# Proposal

## Why

Un solo mensaje con un tipo distinto por elemento no tiene sentido, y faltaba poder enviar los picks como pedidos normales en cola. Implementa F3.15 (revisada) y F3.19.

## What Changes

- Un solo interruptor, "Un mensaje por elemento", decide mensaje y tipo; se quita el interruptor de tipo.
- Interruptor "Enviar uno por uno", solo con un mensaje por elemento: un evento por pick, en orden; apagado envía todo junto.
- Si un envío en cola falla se detiene y se conservan los picks.

## Capabilities

### Modified Capabilities
- `multi-pick`

## Impact

- `ui` (almacén de borradores, lista, caja, envío), pruebas, `docs/`, `skills`.
