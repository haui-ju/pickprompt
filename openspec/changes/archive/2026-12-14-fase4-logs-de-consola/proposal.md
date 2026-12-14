# Proposal

## Why

Para depurar un error visual o de comportamiento Claude necesita lo que la consola del navegador dijo. Implementa F4.4 y F4.5.

## What Changes

- El cargador recoge los mensajes de `console` (`log`, `info`, `warn`, `error`, `debug`) desde que carga la página, en una memoria acotada de 200 entradas. Solo cliente: nunca se leen logs del servidor.
- Botón «Adjuntar logs del navegador» en el compositor; activo, muestra la fila «Logs · prefijo [ ] solo cliente».
- Al enviar, el evento lleva `logs`: los mensajes que empiezan con el prefijo (todos si está vacío), los últimos 50, cada uno acotado a 500 caracteres.
- El límite del cargador pasa de 1,6 KB a 1,9 KB gzip y se documenta la excepción a «cero trabajo en reposo» (autorizado por el usuario el 2026-12-14): el único trabajo en reposo es guardar mensajes en un arreglo en memoria.

## Capabilities

### New Capabilities
- `console-logs`

## Impact

- `common` (esquema y límites de logs), `server` (el evento los lleva), `ui` (cargador, compositor, store), skill, pruebas, `docs/` y `.claude/rules/code-quality.md`.
