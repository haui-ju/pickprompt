## Purpose
Que el panel siga recibiendo clics y escritura cuando la app abre un modal que atrapa el foco o bloquea el resto de la página.

## ADDED Requirements

### Requirement: Panel usable sobre modales de la app
Cuando la app tiene un modal abierto (`aria-modal="true"` o `<dialog>` abierto), el panel MUST colocarse dentro del último modal al pulsar en él y MUST volver al `body` al pulsar fuera del panel. Sin modal abierto MUST NOT moverse. El panel MUST NOT heredar `pointer-events: none` de la página.

#### Scenario: Pulsar el panel con un modal abierto
- **WHEN** hay un modal abierto y el usuario pulsa en el panel
- **THEN** el panel queda dentro del modal y el foco se mantiene en el campo que el usuario pulsó

#### Scenario: Pulsar fuera del panel
- **WHEN** el panel está dentro de un modal y el usuario pulsa fuera del panel
- **THEN** el panel vuelve a `body` antes de que la página reciba la pulsación

#### Scenario: Sin modal
- **WHEN** no hay ningún modal abierto y el usuario pulsa en el panel
- **THEN** el panel sigue en `body`

#### Scenario: Página con pointer-events none
- **WHEN** `body` tiene `pointer-events: none`
- **THEN** el panel sigue recibiendo clics
