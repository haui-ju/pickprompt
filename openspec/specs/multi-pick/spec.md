# multi-pick Specification

## Purpose

Reunir varios picks de la página en un solo envío para que Claude los atienda juntos y ahorrar tokens.

## Requirements

### Requirement: Pines y bandeja de picks
La barra MUST tener un botón de multi-pick junto a Pick. Con él activo el modo pick MUST seguir activo tras cada clic y cada elemento elegido MUST marcarse con un pin numerado en su esquina superior derecha, vacío mientras no tenga texto. El usuario MUST poder abrir cada pick desde su pin, cambiar su texto y su tipo, quitarlo y ocultar los pines antes de enviar. Una bandeja sobre la barra MUST mostrar la cantidad de picks y ofrecer abrir la lista, vaciar y enviar todo.

#### Scenario: Elegir varios elementos
- **WHEN** el usuario activa el multi-pick y hace clic en tres elementos
- **THEN** quedan tres pines numerados 1, 2 y 3 vacíos y el modo pick sigue activo

#### Scenario: Escribir un pick desde su pin
- **WHEN** el usuario pasa el cursor por el pin 2 y escribe un texto
- **THEN** se abre la caja de ese pick con su número y su elemento, y al guardarla el pin deja de verse vacío

#### Scenario: Cada pick con su tipo
- **WHEN** el usuario cambia el tipo de un pick en su caja o en la lista
- **THEN** los demás picks conservan el suyo

#### Scenario: Quitar un pick
- **WHEN** el usuario quita el pick 1 de tres desde la lista
- **THEN** los otros dos pasan a ser 1 y 2 y sus pines cambian de número

#### Scenario: Ocultar pines
- **WHEN** el usuario pulsa el botón de ojo
- **THEN** los pines se ocultan y el botón pasa a "Mostrar pines"

#### Scenario: Salir del modo
- **WHEN** el usuario pulsa Escape o vuelve a pulsar el botón multi-pick
- **THEN** el modo termina y los picks se vacían

### Requirement: Envío único
"Enviar todo" MUST mandar los picks con texto en un solo evento con la lista `picks`, y MUST vaciar el borrador. Con un solo pick con texto MUST mandar el evento de siempre.

#### Scenario: Tres picks en un evento
- **WHEN** hay tres picks con texto y el usuario pulsa "Enviar todo"
- **THEN** el servidor recibe un solo evento con tres `picks` en orden

#### Scenario: Pick sin texto
- **WHEN** uno de tres picks está vacío y el usuario envía
- **THEN** el evento lleva solo los dos picks con texto

#### Scenario: Un solo pick
- **WHEN** hay un único pick con texto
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
