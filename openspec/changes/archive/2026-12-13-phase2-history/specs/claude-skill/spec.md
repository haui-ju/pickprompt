# Spec Delta

## MODIFIED Requirements

### Requirement: Permisos mínimos sin confirmaciones
La skill MUST preautorizar solo los comandos `serve`, `stats`, `poll`, `reply` y `history` de `pickprompt`, para que levantar el servidor, atender cada evento y consultar el historial no pidan permiso, y MUST NOT preautorizar otros comandos. `init` MUST añadir `history` a los permisos que ofrece.

#### Scenario: Evento sin interrupciones
- **WHEN** llega un evento durante una sesión con la skill activa
- **THEN** Claude ejecuta `reply` sin que aparezca una solicitud de permiso

#### Scenario: Consultar el historial
- **WHEN** el usuario pide un pedido pasado con `/pickprompt history`
- **THEN** Claude ejecuta la búsqueda sin que aparezca una solicitud de permiso
