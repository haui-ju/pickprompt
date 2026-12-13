# Spec Delta

## ADDED Requirements

### Requirement: Adjuntos en la entrada
La entrada del historial MUST incluir la lista de sus adjuntos (nombre, tipo, ruta y pick) en `entry.json` y en `entry.md`, y sus archivos MUST vivir en la carpeta de la entrada, de modo que borrar la entrada los borra.

#### Scenario: Entrada con adjuntos
- **WHEN** un pedido con una captura se guarda en el historial
- **THEN** la carpeta de la entrada tiene `images/` con la captura y `entry.md` la lista

#### Scenario: Borrar el historial
- **WHEN** se ejecuta `history clear`
- **THEN** también desaparecen los adjuntos
