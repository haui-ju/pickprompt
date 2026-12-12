# Spec Delta

## MODIFIED Requirements

### Requirement: Arranque de la escucha
`/pickprompt live` MUST arrancar `Monitor` con el comando de `pickprompt poll` en segundo plano, y MUST re-armarlo cuando el `Monitor` expire o termine mientras la sesión siga activa.

#### Scenario: Inicio
- **WHEN** el usuario ejecuta `/pickprompt live`
- **THEN** la sesión arranca `Monitor` con `poll` y confirma que está escuchando

#### Scenario: Expiración del Monitor
- **WHEN** el `Monitor` expira
- **THEN** la sesión lo vuelve a arrancar sin pedir confirmación y los eventos pendientes se reciben

### Requirement: Permisos mínimos sin confirmaciones
La skill MUST preautorizar solo los comandos `serve`, `stats`, `poll` y `reply` de `pickprompt`, para que levantar el servidor y atender cada evento no pida permiso, y MUST NOT preautorizar otros comandos.

#### Scenario: Evento sin interrupciones
- **WHEN** llega un evento durante una sesión con la skill activa
- **THEN** Claude ejecuta `reply` sin que aparezca una solicitud de permiso
