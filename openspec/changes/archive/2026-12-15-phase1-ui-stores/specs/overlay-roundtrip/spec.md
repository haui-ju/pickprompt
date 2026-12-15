## MODIFIED Requirements

### Requirement: Presupuesto de peso
El cargador MUST pesar como máximo 1,9 KB gzip y el panel como máximo 31,1 KB gzip (31808 bytes).

#### Scenario: Compilación
- **WHEN** se compila el overlay
- **THEN** los dos archivos respetan su límite
