# Spec Delta

## MODIFIED Requirements

### Requirement: Presupuesto de peso
El cargador MUST pesar como máximo 1,6 KB gzip y el panel como máximo 25 KB gzip.

#### Scenario: Compilación
- **WHEN** se compila el overlay
- **THEN** los dos archivos respetan su límite
