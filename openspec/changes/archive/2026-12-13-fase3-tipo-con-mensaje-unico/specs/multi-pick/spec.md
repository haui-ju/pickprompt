# Spec Delta

## ADDED Requirements

### Requirement: Tipo por elemento con mensaje único
Con un mensaje único y un tipo por elemento, el evento MUST llevar el mensaje en `prompt` y, en cada pick, su tipo y su posición. La lista MUST mostrar el selector de posición en los picks de tipo Insertar.

#### Scenario: Tipos distintos con un mensaje
- **WHEN** hay un mensaje, un pick en Preguntar y otro en Insertar con posición derecha
- **THEN** el evento lleva el mensaje en `prompt` y los picks con `ask` y `insert` (posición `right`)
