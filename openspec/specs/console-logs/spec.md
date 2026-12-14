# console-logs Specification

## Purpose

TBD - created by archiving change fase4-logs-de-consola. Update Purpose after archive.

## Requirements

### Requirement: Captura de consola desde la carga
El cargador MUST guardar en memoria los mensajes de `console` del navegador desde que carga la página, hasta 200, descartando los más antiguos, sin alterar lo que la consola muestra.

#### Scenario: Mensaje anterior a abrir el panel
- **WHEN** la página escribe `console.error("app: falló")` antes de que el usuario active nada
- **THEN** el mensaje queda disponible para adjuntarlo después

### Requirement: Solo logs del cliente
Los logs MUST venir únicamente de la consola del navegador; MUST NOT leerse ni enviarse logs del servidor.

#### Scenario: Evento con logs
- **WHEN** se envía un pedido con los logs activados
- **THEN** el evento lleva solo mensajes recogidos en el navegador

### Requirement: Adjuntar logs desde el compositor
El compositor MUST tener un botón para adjuntar logs y, activo, un campo de prefijo; el evento MUST llevar `logs` con los mensajes que empiecen con el prefijo (todos si está vacío), los últimos 50, cada uno de hasta 500 caracteres.

#### Scenario: Filtrar por prefijo
- **WHEN** hay mensajes `app: a`, `otro: b` y el prefijo es `app:`
- **THEN** el evento lleva solo `app: a`

#### Scenario: Sin activar
- **WHEN** el botón de logs no está activo
- **THEN** el evento no lleva `logs`

### Requirement: Protocolo de logs
`logs` MUST ser opcional, con máximo 50 entradas y nivel entre `log`, `info`, `warn`, `error`, `debug`; MUST conservarse al reintentar.

#### Scenario: Nivel desconocido
- **WHEN** llega un evento con un log de nivel `trace`
- **THEN** el servidor lo rechaza como inválido
