# Spec Delta

## MODIFIED Requirements

### Requirement: Aviso de agente ausente
El overlay MUST avisar "sin agente conectado" mientras el servidor indique que no hay oyente, y "servidor apagado" mientras no pueda conectar con él, con colores distintos, y MUST retirar cada aviso cuando se resuelva.

#### Scenario: Sin oyente
- **WHEN** el overlay se abre y no hay una sesión de Claude escuchando
- **THEN** el overlay muestra "sin agente conectado"

#### Scenario: Oyente que aparece
- **WHEN** una sesión de Claude empieza a escuchar con el overlay abierto
- **THEN** el aviso desaparece

#### Scenario: Servidor apagado
- **WHEN** el servidor se apaga con el overlay abierto
- **THEN** el overlay muestra "servidor apagado" y, al volver, lo retira solo
