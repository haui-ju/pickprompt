# Spec Delta

## ADDED Requirements

### Requirement: Estilos computados en el elemento
El panel MUST enviar en `element.styles` los valores computados de las propiedades que pide la plantilla del pick, leídos al enviar, y MUST NOT leerlos si la plantilla no los pide. El servidor MUST aceptar `element.styles` y pasarlo a Claude tal cual.

#### Scenario: Tipo con estilos
- **WHEN** el usuario envía con un tipo que pide `color` y `font-size`
- **THEN** el evento trae `element.styles` con los valores reales de esas dos propiedades

#### Scenario: Tipo sin estilos
- **WHEN** el tipo no pide estilos
- **THEN** el elemento no trae `styles`

#### Scenario: Varios picks
- **WHEN** dos picks usan tipos con listas distintas
- **THEN** cada pick trae los estilos de su lista
