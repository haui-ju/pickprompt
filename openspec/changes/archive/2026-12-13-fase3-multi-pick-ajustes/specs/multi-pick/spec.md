# Spec Delta

## ADDED Requirements

### Requirement: Mensaje único o por elemento
La lista de picks MUST tener un interruptor entre un mensaje único para todos los elementos (por defecto) y un mensaje por elemento. Al pasar a mensaje único los mensajes individuales MUST unirse con saltos de línea; al pasar a un mensaje por elemento el mensaje único MUST quedar en el primer elemento. Con mensaje único el evento MUST llevar el mensaje en `prompt` y los `picks` sin texto propio.

#### Scenario: Mensaje único por defecto
- **WHEN** el usuario elige tres elementos y escribe un mensaje
- **THEN** el evento lleva ese mensaje en `prompt` y tres `picks` sin `prompt`

#### Scenario: De por elemento a único
- **WHEN** hay mensajes "uno" y "dos" y el usuario cambia a mensaje único
- **THEN** el mensaje único es "uno" y "dos" en líneas separadas

#### Scenario: De único a por elemento
- **WHEN** hay un mensaje único y el usuario cambia a un mensaje por elemento
- **THEN** el primer elemento conserva ese mensaje y los demás quedan vacíos

### Requirement: Origen abreviado con tooltip
En la lista de picks y en la caja de petición el origen MUST mostrar el archivo y la línea si se encontraron o, si no, las tres últimas anidaciones del selector. Al pasar el cursor MUST salir un tooltip con el camino completo de cabecera y el HTML del elemento debajo.

#### Scenario: Sin archivo de origen
- **WHEN** el elemento no tiene archivo de origen y su selector tiene seis niveles
- **THEN** se muestran solo los tres últimos y el tooltip trae el selector completo

#### Scenario: Con archivo de origen
- **WHEN** el elemento tiene archivo y línea
- **THEN** se muestran el archivo y la línea y el tooltip los trae de cabecera

## MODIFIED Requirements

### Requirement: Envío único
"Enviar todo" MUST mandar los picks con texto en un solo evento con la lista `picks`, y MUST vaciar el borrador. Con un solo pick con texto MUST mandar el evento de siempre. En el modo de mensaje único MUST mandar todos los picks si el mensaje no está vacío.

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
