# loader Specification

## Purpose

Que pickprompt casi no cueste nada mientras no se usa: un cargador mínimo muestra un botón y descarga el panel solo cuando se pide.

## Requirements

### Requirement: Carga bajo demanda
La primera descarga MUST pesar como máximo 1,6 KB gzip y MUST NOT pedir el panel hasta que el usuario lo active.

#### Scenario: Página recién abierta
- **WHEN** se abre la app sin tocar pickprompt
- **THEN** solo se descarga el cargador

### Requirement: Botón de reposo
En reposo MUST verse solo un botón pequeño, que se arrastra sin salirse de la ventana y con doble clic abre la barra con Pick activo.

#### Scenario: Doble clic
- **WHEN** el usuario hace doble clic en el botón
- **THEN** se abre la barra con Pick activo

#### Scenario: Arrastrar
- **WHEN** el usuario arrastra el botón fuera de la ventana
- **THEN** queda dentro y sigue ahí al recargar

### Requirement: Barra abierta tras recargar
Si la barra estaba abierta, MUST volver a abrirse al recargar la página.

#### Scenario: Recarga
- **WHEN** la página se recarga con la barra abierta
- **THEN** la barra aparece sin tener que abrirla

### Requirement: Atajos configurables
`Alt + P` MUST encender y apagar Pick, también en reposo, y cada atajo MUST poder cambiarse en `.pickprompt/shortcuts.yaml`.

#### Scenario: Atajo propio
- **WHEN** `shortcuts.yaml` define otro atajo para Pick
- **THEN** ese atajo lo enciende y `Alt + P` no hace nada

### Requirement: Reposo sin coste
En reposo MUST haber como máximo un oyente global, el del teclado, y MUST NOT haber observadores ni temporizadores.

#### Scenario: Sin usar
- **WHEN** la barra está cerrada
- **THEN** no hay oyentes de ratón, observadores ni sondeos

### Requirement: Sin telemetría ni banners
pickprompt MUST hacer peticiones solo a su servidor local y MUST NOT escribir en la consola del navegador.

#### Scenario: Sesión completa
- **WHEN** se elige, se envía y se recibe la respuesta
- **THEN** no hay peticiones a otros destinos ni mensajes en la consola
