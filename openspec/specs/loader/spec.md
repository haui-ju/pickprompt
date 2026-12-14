# loader Specification

## Purpose

Un cargador mínimo muestra la barra al abrir la página y deja un botón pequeño cuando el usuario la minimiza, sin coste mientras está minimizada.

## Requirements

### Requirement: Carga del panel
La primera descarga MUST pesar como máximo 1,6 KB gzip. El panel MUST descargarse al abrir la página, salvo que el usuario haya minimizado la barra en esa pestaña; entonces MUST NOT pedirse hasta que el usuario lo active.

#### Scenario: Página recién abierta
- **WHEN** se abre la app sin haber minimizado
- **THEN** se descargan el cargador y el panel y se ve la barra

#### Scenario: Barra minimizada
- **WHEN** se abre la app con la barra minimizada en esa pestaña
- **THEN** solo se descarga el cargador

### Requirement: Barra al iniciar
Al abrir la página la barra MUST verse extendida. Solo si el usuario la minimiza MUST quedar un botón pequeño, que respete el tema elegido, se arrastre sin salirse de la ventana y con doble clic abra la barra con Pick activo; esa minimización MUST recordarse en la pestaña al recargar.

#### Scenario: Página nueva
- **WHEN** se abre la página sin haber minimizado
- **THEN** se ve la barra y no el botón

#### Scenario: Minimizada y recarga
- **WHEN** el usuario minimiza y recarga
- **THEN** sigue el botón y no se descarga el panel

#### Scenario: Tema oscuro
- **WHEN** el tema elegido es oscuro y se minimiza
- **THEN** el botón se ve con fondo oscuro

### Requirement: Atajos configurables
`Alt + P` MUST encender y apagar Pick, también en reposo, y cada atajo MUST poder cambiarse en `.pickprompt/shortcuts.yaml`.

#### Scenario: Atajo propio
- **WHEN** `shortcuts.yaml` define otro atajo para Pick
- **THEN** ese atajo lo enciende y `Alt + P` no hace nada

### Requirement: Reposo sin coste
En reposo MUST haber como máximo un oyente global, el del teclado, y MUST NOT haber observadores ni temporizadores.

#### Scenario: Sin usar
- **WHEN** la barra está minimizada
- **THEN** no hay oyentes de ratón, observadores ni sondeos

### Requirement: Sin telemetría ni banners
pickprompt MUST hacer peticiones solo a su servidor local y MUST NOT escribir en la consola del navegador.

#### Scenario: Sesión completa
- **WHEN** se elige, se envía y se recibe la respuesta
- **THEN** no hay peticiones a otros destinos ni mensajes en la consola
