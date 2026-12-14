# Spec Delta

## ADDED Requirements

### Requirement: Enviar uno por uno
Con un mensaje por elemento la lista MUST ofrecer un interruptor para enviar los picks en cola, un evento por pick y en orden.

#### Scenario: Cola de tres picks
- **WHEN** hay tres picks con mensaje, el interruptor está activo y el usuario envía
- **THEN** el servidor recibe tres eventos sin `picks`, en orden
