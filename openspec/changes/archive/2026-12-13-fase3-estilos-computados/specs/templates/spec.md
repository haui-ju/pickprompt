# Spec Delta

## ADDED Requirements

### Requirement: Plantilla que pide los estilos
Una plantilla MUST poder pedir los estilos computados con `styles:` en su encabezado, como `true` (conjunto por defecto) o como lista de propiedades CSS, y el resumen que recibe el panel MUST incluir la lista resuelta. Los nombres que no sean propiedades CSS MUST descartarse.

#### Scenario: styles true
- **WHEN** una plantilla declara `styles: true`
- **THEN** su resumen trae el conjunto por defecto de propiedades

#### Scenario: Lista propia
- **WHEN** declara `styles: color, padding`
- **THEN** su resumen trae solo `color` y `padding`

#### Scenario: Nombre inválido
- **WHEN** la lista incluye `color; x`
- **THEN** ese nombre se descarta y los demás se conservan

#### Scenario: Sin styles
- **WHEN** la plantilla no declara `styles`
- **THEN** su resumen no trae lista
