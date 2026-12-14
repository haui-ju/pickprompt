# area-selection Specification

## Purpose

TBD - created by archiving change fase4-seleccion-de-area. Update Purpose after archive.

## Requirements

### Requirement: Dibujar un área
Con el botón «Área» activo, arrastrar el puntero MUST dibujar un rectángulo con sus medidas y, al soltar, abrir el compositor sobre el área con `selection = { kind: "area", width, height, elements }`.

#### Scenario: Dibujar sobre dos botones
- **WHEN** el usuario activa «Área» y arrastra un rectángulo que cubre dos botones
- **THEN** el compositor muestra `área W×H` y el evento lleva las medidas y los selectores de los botones cruzados

#### Scenario: Área sin tamaño
- **WHEN** el usuario suelta sin haber arrastrado
- **THEN** no se abre el compositor y el modo sigue activo

### Requirement: Marca del área
El rectángulo MUST verse punteado con sus medidas mientras se dibuja y mientras se escribe el pedido.

#### Scenario: Componer sobre un área
- **WHEN** el compositor está abierto sobre un área
- **THEN** el rectángulo sigue marcado con sus medidas y el elemento contenedor no se resalta entero

### Requirement: Cancelar el modo área
Esc o pulsar de nuevo el botón MUST salir del modo área sin abrir el compositor.

#### Scenario: Esc durante el modo área
- **WHEN** el usuario pulsa Esc con el modo área activo
- **THEN** el modo termina y la página vuelve a recibir clics

### Requirement: El arrastre no actúa sobre la página
Mientras el modo área está activo, los clics y arrastres MUST NOT llegar a la página.

#### Scenario: Arrastre sobre un botón
- **WHEN** el usuario dibuja un área empezando sobre un botón de la página
- **THEN** el botón no recibe el clic
