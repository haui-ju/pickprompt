## MODIFIED Requirements

### Requirement: Estilos de los componentes
Un componente MUST mostrarse con sus estilos en cualquier parte del panel donde se use, también en los bundles que se cargan bajo demanda. Los estilos MUST adoptarse una sola vez por página, y las variables de color y la base MUST aplicarse antes que los de cualquier componente. Con esto el panel MUST NOT pesar más de 31936 bytes gzip (nivel 9) ni el cargador más de 1946.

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
- **THEN** el panel pesa como máximo 31936 bytes y el cargador como máximo 1946
