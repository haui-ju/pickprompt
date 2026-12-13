# Spec Delta

## MODIFIED Requirements

### Requirement: Selector de modo
La caja MUST mostrar el tipo elegido, con el de por defecto marcado al abrirse, y ofrecer los disponibles en una rejilla de iconos como la de la maqueta; el evento MUST indicar el elegido.

#### Scenario: Cambiar de modo
- **WHEN** el usuario elige Preguntar y envía
- **THEN** el evento que recibe el agente indica que es de ese tipo

#### Scenario: Sin elegir
- **WHEN** el usuario envía sin tocar el selector
- **THEN** el evento indica el tipo por defecto

### Requirement: Normal edita
Las reglas por defecto del tipo Normal MUST ordenar a Claude que haga el cambio en el código y responda con un resumen y los archivos cambiados.

#### Scenario: Cambio pedido
- **WHEN** llega un evento Normal que pide un cambio
- **THEN** Claude edita el archivo y responde `done`

### Requirement: Preguntar no modifica
Las reglas por defecto del tipo Preguntar MUST ordenar a Claude que no modifique ningún archivo y responda `answer`.

#### Scenario: Pregunta
- **WHEN** llega un evento de pregunta
- **THEN** Claude responde sin cambiar archivos
