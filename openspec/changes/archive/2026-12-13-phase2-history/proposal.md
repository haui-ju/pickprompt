# Proposal

## Why

Los pedidos viven solo en memoria: al reiniciar el servidor se pierde qué se pidió, qué respondió Claude y qué archivos tocó, y el usuario no puede consultarlo ni volver a un pedido que falló. Implementa F2.18, F2.19, F2.20, F2.21 y F2.10 (MVP 2, change 3).

## What Changes

- El servidor guarda una carpeta por prompt en `.pickprompt/history/<AAAAMMDD>-<HHMM>-<id>/` con `entry.json` (única fuente) y `entry.md` (vista para leer, generada del JSON): prompt, página sin parámetros, tipo, elemento, origen en código, estado, tiempos, pasos de Claude, respuesta con bloques y archivos cambiados.
- Las repreguntas y las contestaciones a una pregunta de Claude se guardan en la misma entrada; un reintento guarda el id del original (`retryOf`).
- Los pedidos rechazados, fallidos e interrumpidos también quedan. Al arrancar, los que estaban a medias pasan a `interrupted`.
- `history.retentionDays` en `config.yaml` (nulo por defecto); con un número, el servidor borra lo más antiguo al arrancar y una vez al día.
- Nuevo `pickprompt history`: lista y filtra entradas (por estado, texto y fecha) con una línea por entrada, sin que Claude lea los archivos; `pickprompt history clear` cuenta o borra por antigüedad.
- La skill `/pickprompt` gana el subcomando `history`: sin nada más muestra lo que se puede pedir; con una frase, busca; para borrar, dice cuántas, pide confirmación y borra.

Fuera de alcance: ventana del historial en la página y reejecutar (MVP 3, F3.12), tokens consumidos, y `model` y hooks (change 4).

## Capabilities

### New Capabilities
- `history`: guardar cada pedido y su resultado en disco.
- `history-query`: consultar y limpiar el historial.

### Modified Capabilities
- `preferences`: `history.retentionDays`.
- `claude-skill`: subcomando `history`.

## Impact

- `common` (`retryOf`), `server` (módulo `history`, arranque y retención), `cli` (`history`), `ui` (el reintento envía `retryOf`), `skills`, `docs/`. Sin dependencias nuevas: `yaml`, `zod` y `marked` ya están.
- El panel apenas cambia de peso (solo `retryOf` en el envío).
