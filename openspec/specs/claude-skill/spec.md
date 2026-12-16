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

### Requirement: Hooks de aprobación
La skill MUST declarar los hooks de Claude Code que avisan de una aprobación pendiente, y esos hooks MUST ejecutar solo `pickprompt activity` sin añadir permisos nuevos.

#### Scenario: Skill activa
- **WHEN** la skill está activa y Claude espera una aprobación
- **THEN** el hook avisa al servidor sin que aparezca una solicitud de permiso adicional

### Requirement: Delegar por modelo
Cuando el evento trae `model`, la skill MUST ordenar atender el pedido en un subagente con ese modelo y responder la sesión una sola vez con `reply`; sin `model`, MUST atenderlo la propia sesión.

#### Scenario: Plantilla con modelo
- **WHEN** llega un evento con `model`
- **THEN** Claude delega el trabajo a un subagente con ese modelo y la sesión envía la única respuesta

#### Scenario: Plantilla sin modelo
- **WHEN** llega un evento sin `model`
- **THEN** la sesión hace el trabajo ella misma

#### Scenario: Subagente sin respuesta
- **WHEN** el subagente falla
- **THEN** la sesión responde `error` con el motivo corto

### Requirement: Sesión abierta en la app de un monorepo
Los subcomandos `live`, `stop`, `history` y `remove` MUST comprobar primero que la carpeta actual contiene `.pickprompt/`. Si no la contiene, MUST buscarla hacia abajo, decir en qué carpeta está y pedir al usuario que abra la sesión allí, sin ejecutar ningún comando de pickprompt. Con varias apps, MUST listarlas. `init` MUST escribir las reglas de permiso en el `.claude/settings.local.json` de la app y cerrar indicando la carpeta donde abrir la sesión.

#### Scenario: Sesión en la raíz del monorepo
- **WHEN** el usuario ejecuta `/pickprompt live` desde la raíz del repo y `.pickprompt/` está en `apps/shell`
- **THEN** la skill dice que abra la sesión en `apps/shell` y no ejecuta `pnpm exec pickprompt`

#### Scenario: Varias apps con pickprompt
- **WHEN** hay `.pickprompt/` en más de una app bajo la carpeta actual
- **THEN** la skill lista las rutas y pide elegir en cuál abrir la sesión

#### Scenario: Sesión en la app
- **WHEN** la carpeta actual contiene `.pickprompt/`
- **THEN** el subcomando continúa sin cambios

#### Scenario: Permisos de init
- **WHEN** el usuario autoriza los permisos durante `init` en un monorepo
- **THEN** las reglas quedan en `<app>/.claude/settings.local.json`

### Requirement: Seguimiento que la sesión no recuerda
Cuando un evento trae `replyTo` con un `id` que la sesión no recuerda, la skill MUST buscar ese `id` en `.pickprompt/history` y leer su entrada antes de responder. Si la sesión lo recuerda MUST NOT leer el historial.

#### Scenario: Seguimiento tras limpiar la sesión
- **WHEN** llega un evento con `replyTo` y la sesión no tiene ese pedido
- **THEN** Claude busca el `id` en `.pickprompt/history`, lee la entrada y responde con ese contexto

#### Scenario: Seguimiento en la misma sesión
- **WHEN** llega un evento con `replyTo` de un pedido atendido en la sesión
- **THEN** Claude responde sin leer el historial
