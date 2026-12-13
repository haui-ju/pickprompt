# insert-position Specification

## Purpose

Que el usuario pueda indicar dónde se inserta un elemento nuevo, sin obligarlo.

## Requirements

### Requirement: Botones de posición
Con el tipo Insertar la caja MUST mostrar cinco botones con icono y tooltip (Arriba, Abajo, Izquierda, Derecha, Centro). Elegirlos es opcional y pulsar el elegido lo quita. Con otro tipo no MUST aparecer ninguno.

#### Scenario: Elegir posición
- **WHEN** el usuario elige Insertar y pulsa Abajo
- **THEN** Abajo queda marcado y los demás no

#### Scenario: Quitar la posición
- **WHEN** el usuario pulsa de nuevo el botón elegido
- **THEN** no queda ninguna posición elegida

#### Scenario: Otro tipo
- **WHEN** el tipo elegido no es Insertar
- **THEN** no hay botones de posición

### Requirement: Marca en la página
Con una posición elegida, la página MUST marcar junto al elemento dónde irá lo nuevo, sin modificar la app, y la marca MUST seguir al elemento al desplazar.

#### Scenario: Marca visible
- **WHEN** hay una posición elegida
- **THEN** una marca aparece en ese lado del elemento

#### Scenario: Sin posición
- **WHEN** no hay posición elegida
- **THEN** no hay marca

### Requirement: Posición en el evento
El evento MUST incluir `position` solo cuando el usuario la eligió; sin ella Claude MUST deducirla de lo escrito y preguntar si no está claro.

#### Scenario: Con posición
- **WHEN** el usuario envía con Derecha elegido
- **THEN** el agente recibe `position` con `right`

#### Scenario: Sin posición
- **WHEN** el usuario envía sin elegir
- **THEN** el evento no trae `position`
