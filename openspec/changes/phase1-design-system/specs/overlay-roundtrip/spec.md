# Spec Delta

## ADDED Requirements

### Requirement: Campo de varias líneas
El campo en el que se escribe al agente MUST crecer con el texto hasta un alto máximo y desplazarse a partir de él, MUST enviar con `Enter` y MUST insertar un salto de línea con `Shift + Enter`.

#### Scenario: Enviar con Enter
- **WHEN** el usuario escribe un texto y pulsa `Enter`
- **THEN** el prompt se envía

#### Scenario: Salto de línea
- **WHEN** el usuario pulsa `Shift + Enter`
- **THEN** se añade una línea y no se envía nada

#### Scenario: Texto largo
- **WHEN** el texto supera el alto máximo
- **THEN** el campo deja de crecer y permite desplazarse

### Requirement: Tema según el sistema
El overlay MUST usar el tema claro u oscuro que pida el sistema operativo, sin modificar los estilos de la aplicación.

#### Scenario: Sistema en oscuro
- **WHEN** el sistema prefiere el tema oscuro
- **THEN** el panel se muestra con los colores del tema oscuro

### Requirement: Presupuesto de peso
El bundle del overlay MUST pesar como máximo 15 KB gzip.

#### Scenario: Compilación
- **WHEN** se compila el overlay
- **THEN** su tamaño comprimido no supera 15 KB
