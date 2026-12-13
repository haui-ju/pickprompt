# Spec Delta

## ADDED Requirements

### Requirement: Varias pestañas
Con varias pestañas abiertas, cada una MUST mostrar solo las respuestas y la cola de sus propios pedidos, y todas MUST reflejar el estado del agente.

#### Scenario: Dos pestañas
- **WHEN** dos pestañas envían un pedido cada una
- **THEN** cada respuesta aparece solo en la pestaña que la pidió
