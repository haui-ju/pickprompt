# Spec Delta

## ADDED Requirements

### Requirement: Uso de la lista y la caja de un pick
Al activar el multi-pick la lista de picks MUST abrirse sola. Vaciar o enviar MUST borrar también el mensaje único. La caja de un pick MUST traer al pie los interruptores de mensaje y de tipo. La lista y la caja MUST poder moverse con un asa sin salirse de la ventana.

#### Scenario: Lista al activar
- **WHEN** el usuario activa el multi-pick
- **THEN** la lista de picks se muestra

#### Scenario: Vaciar
- **WHEN** hay un mensaje único guardado y el usuario pulsa Vaciar
- **THEN** el mensaje queda vacío

#### Scenario: Mover la lista
- **WHEN** el usuario arrastra el asa de la lista
- **THEN** la lista se mueve y no se sale de la ventana
