# Spec Delta

## MODIFIED Requirements

### Requirement: Presupuesto de peso
El bundle del overlay MUST pesar como máximo 20 KB gzip.

#### Scenario: Compilación
- **WHEN** se compila el overlay
- **THEN** su tamaño comprimido no supera 20 KB
