# question-flow Specification

## Purpose

Que Claude pregunte lo que falta en lugar de inventarlo, y que el usuario conteste sin salir de la página.

## Requirements

### Requirement: Estado de pregunta
`reply` MUST aceptar el estado `question`; el servidor MUST tratarlo como respuesta del pedido, de modo que la cola avanza y Claude no queda esperando.

#### Scenario: Claude pregunta
- **WHEN** Claude responde `question` a un pedido
- **THEN** el pedido deja de estar en curso y la página recibe la pregunta

#### Scenario: Sin límite de espera
- **WHEN** el usuario tarda en contestar
- **THEN** la pregunta sigue disponible y no caduca

### Requirement: Bloque de pregunta
El servidor MUST convertir un bloque `question` en una pregunta con de 2 a 4 opciones, cada una con su texto y lo que hará, y MUST tratar la primera como recomendada. Un bloque mal escrito MUST verse como texto.

#### Scenario: Bloque válido
- **WHEN** la respuesta trae una pregunta y tres líneas `- opción | qué hará`
- **THEN** la pregunta llega con tres opciones y la primera marcada como recomendada

#### Scenario: Una sola opción
- **WHEN** el bloque tiene una sola opción
- **THEN** se ve como texto

### Requirement: Contestar desde el panel
El panel MUST mostrar la pregunta con sus opciones, la recomendada señalada, y siempre un campo libre. Elegir una opción o escribir MUST enviar la respuesta como continuación del pedido, con el mismo tipo.

#### Scenario: Elegir una opción
- **WHEN** el usuario pulsa una opción
- **THEN** se envía un pedido con ese texto y `replyTo` del pedido que preguntó

#### Scenario: Respuesta libre
- **WHEN** el usuario escribe en el campo y pulsa `Enter`
- **THEN** se envía igual, con lo escrito

#### Scenario: Ventana abierta
- **WHEN** llega una pregunta de un pedido Normal
- **THEN** se abre la ventana de respuesta junto al elemento
