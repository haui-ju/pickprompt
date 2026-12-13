# Spec Delta

## ADDED Requirements

### Requirement: Modelo por plantilla
Una plantilla MAY indicar `model` en su cabecera, y el evento que recibe el agente MUST incluirlo solo cuando la plantilla lo define, leído en el momento de entregarlo.

#### Scenario: Con modelo
- **WHEN** la plantilla del pedido indica `model: haiku`
- **THEN** el evento que recibe el agente trae `model` con `haiku`

#### Scenario: Sin modelo
- **WHEN** la plantilla no indica `model`
- **THEN** el evento no trae `model`

#### Scenario: Cambiado sin reiniciar
- **WHEN** el usuario edita `model` en la plantilla y envía otro pedido
- **THEN** el agente recibe el valor nuevo
