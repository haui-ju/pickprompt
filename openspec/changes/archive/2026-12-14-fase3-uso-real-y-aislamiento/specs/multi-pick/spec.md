# Spec Delta

## ADDED Requirements

### Requirement: Cargando en tandas y colas
Una tanda MUST mostrar el cargando en todos sus elementos a la vez, con su número, y una cola MUST marcar con el contorno punteado los elementos que esperan su turno.

#### Scenario: Enviar una tanda
- **WHEN** el usuario envía una tanda de tres picks
- **THEN** los tres elementos cargan a la vez, cada uno con su número

#### Scenario: Enviar en cola
- **WHEN** el usuario envía tres picks en cola
- **THEN** el elemento atendido carga, los que esperan se ven punteados y los terminados quedan en hecho
