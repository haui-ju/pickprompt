# Spec Delta

## ADDED Requirements

### Requirement: Retención del historial
`history.retentionDays` en `config.yaml` MUST ser nulo por defecto, y con un número el servidor MUST borrar las entradas más antiguas al arrancar y una vez al día.

#### Scenario: Sin valor
- **WHEN** `retentionDays` no está definido
- **THEN** no se borra nada

#### Scenario: Con un número
- **WHEN** `retentionDays` es 10 y hay una entrada de hace 11 días
- **THEN** al arrancar la entrada se borra y las demás se conservan
