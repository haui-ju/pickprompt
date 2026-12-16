## ADDED Requirements

### Requirement: Popup arrastrable
La biblioteca MUST ofrecer un popup arrastrable que el contenido use sin conocer cómo se mueve. Se agarra por su asa, sigue al puntero mientras se mantiene pulsado y MUST quedar dentro de la ventana. La posición elegida se conserva mientras el popup muestre lo mismo, y vuelve a su sitio cuando cambia aquello a lo que acompaña. La caja de envío, la lista de picks, la ventana de respuesta y la tarjeta de avance y resultado MUST usarlo.

#### Scenario: Arrastrar por el asa
- **WHEN** el usuario pulsa el asa de un popup, mueve el puntero y suelta
- **THEN** el popup queda donde lo soltó

#### Scenario: Cerca del borde
- **WHEN** el usuario arrastra el popup más allá del borde de la ventana
- **THEN** el popup se queda entero dentro de la ventana

#### Scenario: El contenido sigue usable
- **WHEN** el usuario arrastra sobre el texto del popup, fuera del asa
- **THEN** el popup no se mueve

#### Scenario: Cambia lo que acompaña
- **WHEN** un popup movido pasa a acompañar a otro elemento
- **THEN** aparece junto al nuevo elemento
