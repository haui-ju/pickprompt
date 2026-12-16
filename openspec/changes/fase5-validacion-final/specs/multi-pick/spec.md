## ADDED Requirements

### Requirement: Tanda respondida sin estado por pick
Si la respuesta de una tanda no trae el bloque `picks`, el panel MUST marcar todos sus elementos con el estado general de la respuesta.

#### Scenario: Agente que no escribe el bloque
- **WHEN** el agente responde `done` a una tanda de dos elementos sin bloque `picks`
- **THEN** los dos se marcan como hechos, cada uno con su número
