## Why

El canal está pensado para Claude Code. Otros agentes no tienen un contrato documentado para leer eventos, y la detección de elemento y la resolución de fuente no se pueden reutilizar fuera.

## What Changes

- Modo puente: cualquier agente que lea el poll recibe los eventos y responde; Claude sigue siendo el principal.
- Las piezas internas (detección de elemento, resolución de fuente) se exportan como librería. Es la parte opcional de la fase.

Features: F5.1, F5.2.

Orden: 3 de 6. Último de funciones, para exportar piezas ya estables.

## Capabilities

### New Capabilities

- `bridge-mode`: ejecutar otro agente por cada pedido y exportar las piezas como librería.

### Modified Capabilities

Ninguna: `poll` y `reply` no cambian.

## Impact

`cli/src/commands/bridge/`, `cli/src/library/`, `ui/src/entries/primitives.ts`, `exports` del `package.json` de la raíz y `docs/PROTOCOL.md`. Sin cambios en el panel.
