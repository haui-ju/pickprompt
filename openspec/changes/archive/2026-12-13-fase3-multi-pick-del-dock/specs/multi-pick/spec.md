# Spec Delta

## REMOVED Requirements

### Requirement: Borrador de picks
**Reason**: La maqueta define el multi-pick con un botón en la barra y pines, no con "Añadir otro".
**Migration**: Ver "Pines y bandeja de picks".

## ADDED Requirements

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

## MODIFIED Requirements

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
