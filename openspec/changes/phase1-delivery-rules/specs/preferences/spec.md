# Spec Delta

## ADDED Requirements

### Requirement: Entrega de pendientes
`config.yaml` MUST admitir `deliverQueued`, desactivado por defecto.

#### Scenario: Sin indicarlo
- **WHEN** `config.yaml` no define `deliverQueued`
- **THEN** se comporta como desactivado
