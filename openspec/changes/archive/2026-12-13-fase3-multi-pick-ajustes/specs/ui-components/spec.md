# Spec Delta

## ADDED Requirements

### Requirement: Tooltip que sigue al cursor
Un tooltip MUST verse solo mientras el cursor está sobre su elemento o sobre el propio tooltip, o mientras el elemento tiene el foco de teclado, y MUST cerrarse al perder el cursor aunque el elemento conserve el foco por un clic.

#### Scenario: Clic y salir
- **WHEN** el usuario hace clic en un botón con tooltip y aparta el cursor
- **THEN** el tooltip desaparece

#### Scenario: Pasar al tooltip
- **WHEN** el cursor pasa del elemento al tooltip enriquecido
- **THEN** el tooltip sigue abierto hasta que el cursor sale de ambos
