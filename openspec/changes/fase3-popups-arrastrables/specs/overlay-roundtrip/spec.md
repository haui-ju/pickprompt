## ADDED Requirements

### Requirement: Tarjeta de avance y resultado movible
La tarjeta que muestra el avance y el resultado de un pedido MUST tener un asa arriba y poder arrastrarse, tanto mientras el pedido corre como con el resultado. Al terminar el pedido la tarjeta MUST seguir donde el usuario la dejó, y el botón de descartar MUST seguir funcionando.

#### Scenario: Mover mientras procesa
- **WHEN** el usuario arrastra la tarjeta mientras el pedido corre y luego llega la respuesta
- **THEN** el resultado se ve en la tarjeta en el lugar donde la dejó

#### Scenario: Descartar la tarjeta movida
- **WHEN** el usuario mueve la tarjeta con resultado y pulsa «Descartar»
- **THEN** la tarjeta se cierra

## MODIFIED Requirements

### Requirement: Presupuesto de peso
El cargador MUST pesar como máximo 1,9 KB gzip y el panel como máximo 31,3 KB gzip (32064 bytes).

#### Scenario: Compilación
- **WHEN** se compila el overlay
- **THEN** los dos archivos respetan su límite
