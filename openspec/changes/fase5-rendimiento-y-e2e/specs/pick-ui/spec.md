## RENAMED Requirements

- FROM: `### Requirement: Avance en la esquina superior izquierda`
- TO: `### Requirement: Avance junto al elemento`

## MODIFIED Requirements

### Requirement: Avance junto al elemento
Mientras Claude trabaja, el elemento MUST mostrar el brillo de carga, y la actividad y el resultado MUST mostrarse en una tarjeta junto al elemento; los avisos tipo toast salen en la esquina superior izquierda. El brillo MUST repetirse sin saltos.

#### Scenario: Desplazar la página
- **WHEN** el usuario desplaza la página mientras Claude trabaja
- **THEN** el brillo y la tarjeta siguen al elemento
