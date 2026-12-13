# Spec Delta

## ADDED Requirements

### Requirement: Hooks de aprobación
La skill MUST declarar los hooks de Claude Code que avisan de una aprobación pendiente, y esos hooks MUST ejecutar solo `pickprompt activity` sin añadir permisos nuevos.

#### Scenario: Skill activa
- **WHEN** la skill está activa y Claude espera una aprobación
- **THEN** el hook avisa al servidor sin que aparezca una solicitud de permiso adicional

### Requirement: Delegar por modelo
Cuando el evento trae `model`, la skill MUST ordenar atender el pedido en un subagente con ese modelo y responder la sesión una sola vez con `reply`; sin `model`, MUST atenderlo la propia sesión.

#### Scenario: Plantilla con modelo
- **WHEN** llega un evento con `model`
- **THEN** Claude delega el trabajo a un subagente con ese modelo y la sesión envía la única respuesta

#### Scenario: Plantilla sin modelo
- **WHEN** llega un evento sin `model`
- **THEN** la sesión hace el trabajo ella misma

#### Scenario: Subagente sin respuesta
- **WHEN** el subagente falla
- **THEN** la sesión responde `error` con el motivo corto
