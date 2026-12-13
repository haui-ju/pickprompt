# Spec Delta

## MODIFIED Requirements

### Requirement: Eventos sin respuesta
El servidor MUST NOT caducar un evento por tiempo. MUST marcarlo `interrupted` cuando se pierde la escucha sin que vuelva en 15 s, o cuando el usuario deja de esperarlo.

#### Scenario: Agente que no responde
- **WHEN** un evento entregado lleva mucho tiempo sin respuesta y el agente sigue conectado
- **THEN** sigue en estado `delivered`

#### Scenario: Agente que desaparece
- **WHEN** el agente se desconecta y no vuelve
- **THEN** el evento queda `interrupted`
