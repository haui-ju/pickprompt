# multi-pick Specification

## Purpose

Reunir varios picks de la página en un solo envío para que Claude los atienda juntos y ahorrar tokens.

## Requirements

### Requirement: Borrador de picks
El panel MUST permitir guardar el pick actual en un borrador con su texto, su tipo y su posición, y seguir eligiendo elementos. Cada pick del borrador MUST llevar un número y marcarse en la página con él. El usuario MUST poder abrir, mover antes y quitar cada pick antes de enviar.

#### Scenario: Añadir otro pick
- **WHEN** el usuario escribe un pedido y pulsa "Añadir otro"
- **THEN** el pick queda en el borrador con el número 1 y el panel vuelve a Pick

#### Scenario: Cada pick con su tipo
- **WHEN** el usuario cambia el tipo del pick actual
- **THEN** los picks ya guardados conservan el suyo

#### Scenario: Quitar un pick
- **WHEN** el usuario quita el pick 1 de tres
- **THEN** los otros dos pasan a ser 1 y 2 y su marca en la página cambia

#### Scenario: Editar un pick
- **WHEN** el usuario abre una ficha del borrador
- **THEN** el compositor muestra su texto, tipo y posición, y al guardar lo actualiza en su lugar

### Requirement: Envío único
"Enviar" MUST mandar el pick actual y los del borrador en un solo evento con la lista `picks`, y MUST vaciar el borrador. Con un solo pick MUST mandar el evento de siempre.

#### Scenario: Tres picks en un evento
- **WHEN** hay dos picks en el borrador y el usuario envía un tercero
- **THEN** el servidor recibe un solo evento con tres `picks` en orden

#### Scenario: Un solo pick
- **WHEN** no hay borrador y el usuario envía
- **THEN** el evento no lleva `picks`

#### Scenario: Máximo de picks
- **WHEN** el evento trae más de 12 `picks` o menos de 2
- **THEN** el servidor lo rechaza como inválido

### Requirement: Claude recibe el conjunto
El evento que lee Claude MUST llevar los `picks` y, en `rules`, las reglas comunes una vez y las de cada tipo usado con el número de pick. `model` MUST pasarse solo si todos los tipos usados definen el mismo.

#### Scenario: Dos tipos distintos
- **WHEN** los picks usan Normal e Insertar
- **THEN** `rules` trae las comunes una vez y las de ambos tipos con su número de pick

#### Scenario: Modelos distintos
- **WHEN** un tipo define `model: haiku` y otro no
- **THEN** el evento no lleva `model`

### Requirement: Estado por pick
El servidor MUST leer del mensaje de respuesta un bloque `picks` con una línea `N estado | texto` por pick, quitarlo del mensaje y calcular el estado general. El panel MUST mostrar el estado de cada pick sobre su elemento.

#### Scenario: Todos resueltos
- **WHEN** Claude responde `done` con todos los picks en `done`
- **THEN** el estado general es `done` y cada elemento se marca como hecho

#### Scenario: Resultado parcial
- **WHEN** el pick 1 sale `done` y el 2 `error`
- **THEN** el estado general es `partial`, el 1 se marca como hecho y el 2 como error

#### Scenario: Todos fallan
- **WHEN** todos los picks salen `error`
- **THEN** el estado general es `error`

#### Scenario: Sin bloque
- **WHEN** la respuesta de un envío con picks no trae el bloque
- **THEN** el estado general es el que mandó Claude y no hay estado por pick
