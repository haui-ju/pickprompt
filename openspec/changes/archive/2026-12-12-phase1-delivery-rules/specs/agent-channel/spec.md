# Spec Delta

## MODIFIED Requirements

### Requirement: Entrega sin pérdidas
Los eventos en estado `pending` MUST conservarse y entregarse en orden de creación, de uno en uno: el siguiente solo se entrega cuando el anterior tiene respuesta, se interrumpe o se quita. Un evento solo pasa a `delivered` tras imprimirse y confirmarse.

#### Scenario: Eventos durante una desconexión
- **WHEN** hay tres eventos pendientes y `poll` se conecta
- **THEN** imprime el primero, y cada uno de los otros tras responder al anterior

#### Scenario: Reconexión tras caída del servidor
- **WHEN** el servidor se reinicia con `poll` activo
- **THEN** `poll` se reconecta solo con reintentos crecientes y retoma la entrega

## ADDED Requirements

### Requirement: Pérdida del servidor
Si `poll` no logra reconectar en 30 s, MUST imprimir una línea de error `server_unavailable` y terminar.

#### Scenario: Servidor apagado
- **WHEN** el servidor se apaga y no vuelve
- **THEN** `poll` lo dice y termina con error
