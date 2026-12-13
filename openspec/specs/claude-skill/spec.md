# claude-skill Specification

## Purpose
Skill `/pickprompt` para Claude Code que pone a la sesión a escuchar los eventos del servidor mediante `Monitor` y fija el contrato de responder siempre con `pickprompt reply`, de modo que cada evento reciba un resultado.

## Requirements

### Requirement: Arranque de la escucha
`/pickprompt live` MUST arrancar `Monitor` con el comando de `pickprompt poll` en segundo plano, y MUST re-armarlo cuando el `Monitor` expire o termine mientras la sesión siga activa.

#### Scenario: Inicio
- **WHEN** el usuario ejecuta `/pickprompt live`
- **THEN** la sesión arranca `Monitor` con `poll` y confirma que está escuchando

#### Scenario: Expiración del Monitor
- **WHEN** el `Monitor` expira
- **THEN** la sesión lo vuelve a arrancar sin pedir confirmación y los eventos pendientes se reciben

### Requirement: Contrato de respuesta
Por cada evento recibido, la skill MUST ordenar a Claude que ejecute `pickprompt reply` con el identificador del evento y un estado, incluso cuando el evento no se pueda atender (en ese caso con estado `error` y el motivo).

#### Scenario: Evento atendido
- **WHEN** llega un evento y Claude lo atiende
- **THEN** Claude ejecuta `pickprompt reply <id> done` o `answer` con el mensaje

#### Scenario: Evento que falla
- **WHEN** Claude no puede atender el evento
- **THEN** Claude ejecuta `pickprompt reply <id> error "<motivo>"` en vez de no responder

### Requirement: Permisos mínimos sin confirmaciones
La skill MUST preautorizar solo los comandos `serve`, `stats`, `poll`, `reply` y `history` de `pickprompt`, para que levantar el servidor, atender cada evento y consultar el historial no pidan permiso, y MUST NOT preautorizar otros comandos. `init` MUST añadir `history` a los permisos que ofrece.

#### Scenario: Evento sin interrupciones
- **WHEN** llega un evento durante una sesión con la skill activa
- **THEN** Claude ejecuta `reply` sin que aparezca una solicitud de permiso

#### Scenario: Consultar el historial
- **WHEN** el usuario pide un pedido pasado con `/pickprompt history`
- **THEN** Claude ejecuta la búsqueda sin que aparezca una solicitud de permiso

### Requirement: Invocación solo por el usuario
La skill MUST poder iniciarse únicamente por el usuario, no por iniciativa del modelo.

#### Scenario: Inicio no solicitado
- **WHEN** el usuario no ha escrito `/pickprompt`
- **THEN** el modelo no arranca la escucha por su cuenta
