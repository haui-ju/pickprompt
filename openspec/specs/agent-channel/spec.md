# agent-channel Specification

## Purpose
Canal entre el servidor local y la sesión de Claude Code: entrega los eventos como líneas JSON por la salida estándar de un proceso `poll` y recoge el resultado con un comando `reply`, sin perder eventos aunque el proceso se reinicie.

## Requirements

### Requirement: Una línea JSON por evento
`pickprompt poll` MUST imprimir en la salida estándar exactamente una línea JSON por evento entregado, con `type`, `id`, `prompt` y el elemento asociado si existe, y MUST NOT imprimir líneas de latido ni de depuración.

#### Scenario: Evento entregado
- **WHEN** el servidor recibe un evento mientras `poll` está conectado
- **THEN** `poll` imprime una sola línea JSON con ese evento y el evento pasa a `delivered`

#### Scenario: Salida sin ruido
- **WHEN** `poll` lleva minutos conectado sin eventos
- **THEN** no imprime ninguna línea

### Requirement: Entrega sin pérdidas
Los eventos en estado `pending` MUST conservarse y entregarse en orden de creación, de uno en uno: el siguiente solo se entrega cuando el anterior tiene respuesta, se interrumpe o se quita. Un evento solo pasa a `delivered` tras imprimirse y confirmarse.

#### Scenario: Eventos durante una desconexión
- **WHEN** hay tres eventos pendientes y `poll` se conecta
- **THEN** imprime el primero, y cada uno de los otros tras responder al anterior

#### Scenario: Reconexión tras caída del servidor
- **WHEN** el servidor se reinicia con `poll` activo
- **THEN** `poll` se reconecta solo con reintentos crecientes y retoma la entrega

### Requirement: Un solo oyente por proyecto
El servidor MUST aceptar un único `poll` conectado a la vez. Un segundo `poll` MUST recibir una línea JSON de error con código `agent_already_listening` y terminar, salvo que se use la opción `--takeover`, que reemplaza al oyente anterior.

#### Scenario: Segunda sesión
- **WHEN** ya hay un `poll` conectado y arranca otro sin `--takeover`
- **THEN** el segundo imprime el error `agent_already_listening` y termina con código distinto de cero

#### Scenario: Reemplazo explícito
- **WHEN** arranca un `poll` con `--takeover`
- **THEN** el oyente anterior se desconecta y el nuevo recibe los eventos

### Requirement: Respuesta con `reply`
`pickprompt reply <id> <estado> [mensaje]` MUST registrar en el servidor el resultado del evento con estado `done`, `error` o `answer`, y MUST fallar con código distinto de cero si el evento no existe o ya fue respondido.

#### Scenario: Respuesta correcta
- **WHEN** Claude ejecuta `pickprompt reply <id> done "listo"`
- **THEN** el evento pasa a `done` con el mensaje y `GET /events/{id}` lo muestra

#### Scenario: Evento ya respondido
- **WHEN** se responde dos veces al mismo evento
- **THEN** el segundo intento falla con un mensaje claro y no modifica el resultado

### Requirement: Descubrimiento del servidor
`poll` y `reply` MUST localizar el servidor y el token desde `.pickprompt/` del proyecto actual sin parámetros adicionales, y MUST fallar con un mensaje claro si el servidor no está en marcha.

#### Scenario: Servidor apagado
- **WHEN** se ejecuta `pickprompt reply` y no hay servidor
- **THEN** el comando termina con código distinto de cero indicando cómo arrancarlo

### Requirement: Pérdida del servidor
Si `poll` no logra reconectar en 30 s, MUST imprimir una línea de error `server_unavailable` y terminar.

#### Scenario: Servidor apagado
- **WHEN** el servidor se apaga y no vuelve
- **THEN** `poll` lo dice y termina con error
