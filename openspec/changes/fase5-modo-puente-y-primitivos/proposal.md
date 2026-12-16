## Why

El canal está pensado para Claude Code. Otros agentes no tienen un contrato documentado para leer eventos, y la detección de elemento y la resolución de fuente no se pueden reutilizar fuera.

## What Changes

- Modo puente: cualquier agente que lea el poll recibe los eventos y responde; Claude sigue siendo el principal.
- Las piezas internas (detección de elemento, resolución de fuente) se exportan como librería. Es la parte opcional de la fase.

Features: F5.1, F5.2.

Orden: 3 de 6. Último de funciones, para exportar piezas ya estables.

## Capabilities

### New Capabilities

- `bridge-mode`: contrato del poll para otros agentes.

### Modified Capabilities

- `agent-channel`: un agente que no es Claude puede escuchar y responder.

## Impact

`cli/src/commands/poll/`, `common/` y la documentación del protocolo.

## Por decidir antes de las specs

- Qué agente se usa para validar el modo puente.
- Si F5.2 entra en la v1 o pasa al backlog.
