# Spec Delta

## MODIFIED Requirements

### Requirement: Envío del prompt
El overlay MUST mostrar una caja de texto y un botón enviar tras seleccionar un elemento, y MUST enviar al servidor el texto con la etiqueta, el selector, el texto visible y las clases del elemento, y su ubicación en el código si se conoce. El overlay MUST NOT enviar un prompt vacío.

#### Scenario: Envío válido
- **WHEN** el usuario escribe un texto y pulsa enviar
- **THEN** el servidor recibe un evento con el prompt y los datos del elemento, y el overlay muestra el estado "enviado"

#### Scenario: Texto vacío
- **WHEN** el usuario pulsa enviar con la caja vacía
- **THEN** no se envía ningún evento
