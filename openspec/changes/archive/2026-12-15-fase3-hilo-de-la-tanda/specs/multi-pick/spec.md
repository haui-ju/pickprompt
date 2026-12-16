## MODIFIED Requirements

### Requirement: Enviar en cola
Con un mensaje por elemento la lista MUST ofrecer un interruptor para enviar los picks en cola: un evento por pick, en orden, cada uno como un pedido independiente. Apagado (por defecto) MUST enviarse todo junto en un solo evento. Si un envío falla MUST detenerse y conservar los picks. El interruptor MUST NOT mostrarse con mensaje único. La respuesta de cada pick de la cola MUST verse en la tarjeta de resultado, sin ventana de respuesta ni "Seguir preguntando".

#### Scenario: Cola de tres picks
- **WHEN** hay tres picks con mensaje, el interruptor está activo y el usuario envía
- **THEN** el servidor recibe tres eventos sin `picks`, en el orden de los pines

#### Scenario: Fallo a mitad
- **WHEN** el segundo envío falla
- **THEN** no se envía el tercero y los picks se conservan

#### Scenario: Mensaje único
- **WHEN** el mensaje es único
- **THEN** no hay interruptor de enviar uno por uno

#### Scenario: Respuesta de un pick de la cola
- **WHEN** Claude responde a uno de los pedidos de la cola
- **THEN** el resultado se ve en la tarjeta de resultado y no se abre la ventana de respuesta

## ADDED Requirements

### Requirement: Respuesta de la tanda
La respuesta a una tanda, un evento con todos los picks, MUST abrir la ventana de respuesta, movible y con "Seguir preguntando", junto a la caja que engloba todos los picks, y MUST conservar las marcas numeradas de cada pick. Seguir preguntando MUST enviar un pedido normal encadenado a la tanda (`replyTo`), anclado al primer pick, y su respuesta MUST añadirse debajo en la misma ventana.

#### Scenario: Llega la respuesta de una tanda
- **WHEN** Claude responde a una tanda de tres picks
- **THEN** se abre la ventana de respuesta junto a la caja que engloba los tres elementos y cada pick conserva su marca

#### Scenario: Seguir preguntando tras una tanda
- **WHEN** el usuario escribe en la ventana de la tanda y pulsa `Enter`
- **THEN** se envía un pedido con `replyTo` igual al id de la tanda y la respuesta aparece debajo de la anterior

#### Scenario: Tanda interrumpida
- **WHEN** el servidor avisa de que una tanda quedó interrumpida
- **THEN** la ventana de respuesta muestra el aviso de pedido interrumpido
