# text-selection Specification

## Purpose

TBD - created by archiving change fase4-seleccion-de-texto. Update Purpose after archive.

## Requirements

### Requirement: Seleccionar un fragmento de texto
En Pick, arrastrar el puntero sobre un texto MUST seleccionar ese fragmento y hacer el pick del elemento que lo contiene con `selection = { kind: "text", text }`.

#### Scenario: Arrastrar sobre un título
- **WHEN** el usuario arrastra sobre parte del texto de un título en modo Pick
- **THEN** el compositor abre con la etiqueta `texto` y la cita, y el evento lleva el fragmento exacto

#### Scenario: Arrastrar sin texto
- **WHEN** el usuario arrastra sobre un área sin texto
- **THEN** el pick es el del elemento bajo el puntero, sin `selection`

### Requirement: Marca del fragmento
El fragmento seleccionado MUST marcarse en la página con un subrayado suave mientras se escribe el pedido.

#### Scenario: Componer sobre un texto seleccionado
- **WHEN** el compositor está abierto sobre un texto seleccionado
- **THEN** el fragmento aparece subrayado y el elemento no se resalta entero

### Requirement: Clic sin arrastre
Un clic sin arrastre MUST seguir siendo el pick del elemento completo.

#### Scenario: Clic simple
- **WHEN** el usuario hace clic sobre un texto sin arrastrar
- **THEN** el pick es el del elemento y no lleva `selection`
