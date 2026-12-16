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

## MODIFIED Requirements

### Requirement: Estilos de los componentes
Un componente MUST mostrarse con sus estilos en cualquier parte del panel donde se use, también en los bundles que se cargan bajo demanda. Los estilos MUST adoptarse una sola vez por página, y las variables de color y la base MUST aplicarse antes que los de cualquier componente. Con esto el panel MUST NOT pesar más de 32064 bytes gzip (nivel 9) ni el cargador más de 1946.

#### Scenario: Componente en un bundle bajo demanda
- **WHEN** se abre el diálogo de historial, que carga su bundle
- **THEN** el diálogo se ve con los estilos de su componente y sus botones con los del panel

#### Scenario: Segunda apertura
- **WHEN** el usuario abre un aviso, lo deja cerrarse y lo abre otra vez
- **THEN** la segunda vez se ve igual que la primera

#### Scenario: Sin reglas duplicadas
- **WHEN** un bundle bajo demanda usa un componente cuyos estilos ya adoptó el panel
- **THEN** sus estilos no se adoptan de nuevo

#### Scenario: Variables antes que componentes
- **WHEN** el panel adopta sus estilos
- **THEN** las variables de color y la base van antes que los estilos de cualquier componente

#### Scenario: Presupuestos de tamaño
- **WHEN** se mide el panel y el cargador con gzip nivel 9
- **THEN** el panel pesa como máximo 32064 bytes y el cargador como máximo 1946
