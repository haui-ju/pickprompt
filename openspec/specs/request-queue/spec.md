# request-queue Specification

## Purpose

Ordenar los pedidos al agente, mostrar cuáles esperan y permitir recuperarse cuando uno no llega a responderse.

## Requirements

### Requirement: Cola visible
Con un pedido en curso, los siguientes MUST quedar en cola, y el panel MUST mostrar los suyos con su posición y permitir quitarlos.

#### Scenario: Segundo pedido
- **WHEN** el usuario envía otro pedido mientras Claude trabaja
- **THEN** el panel lo muestra en cola y Claude no lo recibe todavía

#### Scenario: Quitar de la cola
- **WHEN** el usuario quita un pedido en cola
- **THEN** Claude no lo recibe nunca

### Requirement: Sin límite de tiempo
Un pedido MUST NOT caducar mientras el agente siga escuchando.

#### Scenario: Trabajo largo
- **WHEN** Claude tarda diez minutos en responder
- **THEN** el pedido sigue en curso y su respuesta se muestra

### Requirement: Pedido interrumpido
Un pedido MUST quedar `interrupted` si la escucha se pierde y no vuelve en 15 s o si el servidor se apaga, y el panel MUST permitir reintentarlo.

#### Scenario: Se cierra la sesión
- **WHEN** el agente deja de escuchar y no vuelve
- **THEN** el panel muestra el pedido interrumpido con un botón para reintentar

#### Scenario: Respuesta tardía
- **WHEN** llega la respuesta de un pedido interrumpido
- **THEN** se acepta y se muestra

### Requirement: Dejar de esperar
El usuario MUST poder dejar de esperar el pedido en curso, que queda `interrupted` y deja paso al siguiente.

#### Scenario: Pedido atascado
- **WHEN** el usuario deja de esperar con otro en cola
- **THEN** el siguiente se entrega

### Requirement: Envío sin oyente
Sin agente escuchando y con `deliverQueued` desactivado, el envío MUST rechazarse diciendo "sin agente conectado" y MUST NOT ejecutarse después.

#### Scenario: Nadie escucha
- **WHEN** el usuario envía sin ninguna sesión escuchando
- **THEN** el envío se rechaza y conserva el texto escrito

#### Scenario: Re-armado de la escucha
- **WHEN** el usuario envía durante los 15 s tras perderse la escucha y esta vuelve
- **THEN** el pedido se entrega

#### Scenario: Entrega de pendientes activada
- **WHEN** `deliverQueued` está activado y no hay agente
- **THEN** el pedido queda en cola hasta que alguien escuche
