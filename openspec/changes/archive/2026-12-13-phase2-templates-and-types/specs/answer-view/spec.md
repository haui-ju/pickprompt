# Spec Delta

## ADDED Requirements

### Requirement: Resultado con formato
El resultado de un cambio MUST mostrarse junto al elemento con el mismo formato que una respuesta, incluidos los archivos que se abren en el editor.

#### Scenario: Archivos cambiados
- **WHEN** Claude responde `done` con una frase y una lista de archivos
- **THEN** la tarjeta muestra la frase y cada archivo se puede abrir

#### Scenario: Texto plano
- **WHEN** el resultado es una frase sin formato
- **THEN** se ve como texto
