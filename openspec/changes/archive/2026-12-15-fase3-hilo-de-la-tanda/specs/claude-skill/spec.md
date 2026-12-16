## ADDED Requirements

### Requirement: Seguimiento que la sesión no recuerda
Cuando un evento trae `replyTo` con un `id` que la sesión no recuerda, la skill MUST buscar ese `id` en `.pickprompt/history` y leer su entrada antes de responder. Si la sesión lo recuerda MUST NOT leer el historial.

#### Scenario: Seguimiento tras limpiar la sesión
- **WHEN** llega un evento con `replyTo` y la sesión no tiene ese pedido
- **THEN** Claude busca el `id` en `.pickprompt/history`, lee la entrada y responde con ese contexto

#### Scenario: Seguimiento en la misma sesión
- **WHEN** llega un evento con `replyTo` de un pedido atendido en la sesión
- **THEN** Claude responde sin leer el historial
