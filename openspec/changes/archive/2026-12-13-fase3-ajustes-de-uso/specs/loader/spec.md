# Spec Delta

## ADDED Requirements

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
