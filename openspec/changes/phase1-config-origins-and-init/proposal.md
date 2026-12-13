# Proposal

## Why

Hoy pickprompt solo funciona con la app en `localhost`, el puerto está escrito a fuego, `init` no pregunta nada, no hay forma de desinstalarlo y el tema no se puede elegir. Este change deja la instalación y las preferencias bajo control del usuario. Implementa F1.14, F1.15, F1.22, F1.23 y F1.28 (fase 1, change 4).

## What Changes

- `.pickprompt/config.yaml` con `port`, `origins` y `theme`; sustituye a `config.json`.
- El servidor solo entrega el token y acepta peticiones de los `origins` de la lista; si rechaza uno, el panel dice cuál añadir.
- `/pickprompt init` pregunta raíz, direcciones de la app, puerto, condición de desarrollo y permisos de Claude, y pasa las respuestas a `pickprompt init`.
- `.pickprompt/` pasa a compartirse por git; se ignoran `session.json`, `history/` y `hooks.log`.
- `pickprompt remove` y `/pickprompt remove` deshacen lo que hizo `init`.
- Botón de tema en el panel (sistema, claro, oscuro), guardado en `config.yaml`.

Fuera de alcance: `deliverQueued` y las reglas de entrega (F1.16, F1.21, change 5); barra central y botón de reposo (change 6); otros frameworks y gestores de paquetes (F5.8, F5.9).

## Capabilities

### New Capabilities
- `preferences`: preferencias del proyecto en `config.yaml`, incluido el tema.

### Modified Capabilities
- `browser-connection`: orígenes permitidos configurables.
- `project-install`: opciones de `init` y `remove`.
- `install-skill`: formulario de `init` y subcomando `remove`.

## Impact

- `common`, `server`, `cli`, `ui`, `skills`, `docs/`.
- Dependencia nueva en servidor y CLI: `yaml` (ISC, sin dependencias). El panel no gana dependencias.
- Con `*` en `origins`, cualquier web abierta en el navegador puede obtener el token y pedirle a Claude que edite el código.
