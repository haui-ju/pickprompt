# Spec Delta

## ADDED Requirements

### Requirement: Entrada de un envío con varios picks
El historial MUST guardar un envío con varios picks como una sola entrada que lista cada pick numerado con su tipo, posición, elemento, instrucción y estado, y MUST admitir el estado general `partial`.

#### Scenario: Envío de tres picks
- **WHEN** se envían tres picks juntos
- **THEN** hay una sola carpeta de historial cuyo `entry.json` tiene `picks` con tres elementos y `entry.md` los lista numerados

#### Scenario: Resultado parcial
- **WHEN** unos picks salen bien y otros fallan
- **THEN** la entrada queda en estado `partial` y cada pick con el suyo
