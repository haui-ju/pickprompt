# Spec Delta

## ADDED Requirements

### Requirement: Elegir elementos deshabilitados o sin eventos de puntero
Con Pick activo MUST poder elegirse un elemento deshabilitado y uno con `pointer-events: none` que esté dentro del elemento que recibe el clic.

#### Scenario: Botón deshabilitado
- **WHEN** el usuario hace clic en un botón deshabilitado con Pick activo
- **THEN** se abre la caja de petición para ese botón
