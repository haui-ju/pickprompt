## ADDED Requirements

### Requirement: Presupuesto de rendimiento comprobado
Las pruebas de `examples/app` MUST fallar si el cargador pasa de 1946 bytes o el panel de 32448 (gzip nivel 9), si hay alguna tarea larga con la página en reposo, o si al resaltar el cursor la mediana de los fotogramas pasa de 17,5 ms.

#### Scenario: Reposo
- **WHEN** la página lleva cargada y sin tocar varios segundos
- **THEN** no se registra ninguna tarea larga

#### Scenario: Resaltar
- **WHEN** el cursor recorre la página con Pick activo
- **THEN** la mediana de los fotogramas no pasa de 17,5 ms

### Requirement: Cobertura de interfaz versionada
Las pruebas de `examples/app`, que están en el repositorio, MUST cubrir Pick, el envío de un pedido, el multi-pick, los adjuntos y los estados visuales de hecho y error.

#### Scenario: Pedido con adjunto
- **WHEN** se adjunta un archivo a un pedido y se envía
- **THEN** el elemento queda marcado como hecho

#### Scenario: Pedido que falla
- **WHEN** el agente responde con error
- **THEN** el elemento queda marcado en error

### Requirement: Verificación en CI
El repositorio MUST incluir un flujo de GitHub Actions que instale, compile, compruebe tipos, lint y formato, y pase las pruebas unitarias y las de `examples/app` en cada push y pull request.

#### Scenario: Cambio que rompe el presupuesto
- **WHEN** un cambio hace que el panel pase del límite
- **THEN** el flujo falla
