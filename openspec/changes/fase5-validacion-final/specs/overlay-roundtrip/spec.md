## ADDED Requirements

### Requirement: Tarjeta junto al elemento desde el envío
La tarjeta de avance MUST aparecer junto al elemento desde que el pedido empieza a enviarse. Con otro pedido en curso MUST seguir junto al elemento de ese pedido.

#### Scenario: Enviar una tanda
- **WHEN** el usuario envía una tanda y el servidor tarda en contestar
- **THEN** la tarjeta «Enviando…» está junto al primer elemento y no salta de sitio
