# host-modal-layering Specification

## Purpose
Que el panel siga recibiendo clics y escritura cuando la app abre un diálogo, popover o menú que atrapa el foco, se cierra al pulsar fuera o bloquea el resto de la página, sin depender de la librería que lo pinte.

## Requirements

### Requirement: Panel usable sobre modales de la app
Con un diálogo, popover o menú abierto en la app, usar el panel MUST NOT cerrarlo ni quitar el foco de los campos del panel. Los eventos de pulsación, teclado y foco del panel MUST NOT llegar a la página. El panel MUST NOT heredar `pointer-events: none` de la página. El panel y el botón minimizado MUST quedar por encima de cualquier `z-index` de la app. Con un `<dialog>` abierto con `showModal`, el panel MUST estar dentro de él y MUST volver al `body` al cerrarse.

#### Scenario: Elegir, escribir y enviar
- **WHEN** hay un diálogo, popover o menú abierto y el usuario elige un elemento de dentro, escribe y envía
- **THEN** el pedido se envía y lo de la app sigue abierto

#### Scenario: Escape en el panel o durante Pick
- **WHEN** el usuario pulsa `Escape` en el panel o para cancelar un Pick
- **THEN** se cierra solo lo de pickprompt

#### Scenario: Alt + P con el foco en un diálogo de la app
- **WHEN** el foco está dentro de un diálogo de la app y el usuario pulsa `Alt + P`
- **THEN** se activa Pick

#### Scenario: Botón minimizado
- **WHEN** hay un diálogo sin `showModal` abierto y el usuario hace doble clic en el botón minimizado
- **THEN** se abre la barra y el diálogo sigue abierto

#### Scenario: La app recupera el foco
- **WHEN** el usuario vuelve del panel a un campo del diálogo
- **THEN** puede escribir en él

#### Scenario: Cierre normal
- **WHEN** el usuario pulsa `Escape` con el foco fuera del panel y sin Pick activo
- **THEN** la app cierra su diálogo como siempre

#### Scenario: La app usa el z-index máximo
- **WHEN** un diálogo, popover o menú de la app tiene `z-index` 2147483647 o mayor
- **THEN** el panel se ve y recibe los clics por encima de él
