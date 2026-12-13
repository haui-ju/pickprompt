# Proposal

## Why

Cuando Claude espera que el usuario apruebe algo en el editor (editar un archivo, ejecutar un comando), la página sigue mostrando "Claude está trabajando" y parece colgada. Y todas las plantillas se atienden con el modelo de la sesión, aunque un tipo de pedido barato (por ejemplo cambiar un texto) podría delegarse a un modelo más pequeño. Implementa F2.32 y F2.28 (MVP 2, change 4).

## What Changes

- La skill declara hooks de Claude Code para detectar una aprobación pendiente. El panel deja de decir "trabajando" y dice "Esperando tu aprobación en el editor" con lo que se pide (por ejemplo `Editar app/page.tsx`); se retira cuando Claude sigue o responde.
- Como F2.32 pide comprobarlo, se declaran los dos eventos posibles (`PermissionRequest` y `Notification` de permiso) y el registro de `hooks.log` anota su contenido, para confirmar en la app de pruebas cuál se dispara.
- Una plantilla puede indicar `model`; el evento que recibe Claude lo lleva y `live.md` ordena delegar ese pedido a un subagente con ese modelo. Sin `model` responde la sesión.

Fuera de alcance: aprobar desde el navegador (la aprobación sigue en el editor), historial de aprobaciones y modelo por pick (MVP 3).

## Capabilities

### New Capabilities
- `approval-notice`: avisar en la página de que Claude espera una aprobación.

### Modified Capabilities
- `templates`: `model` llega al evento.
- `claude-skill`: hooks de aprobación y delegación por modelo.

## Impact

- `common` (`waiting` en la actividad), `server` (línea de `poll` y mensaje de actividad), `cli` (hook de aprobación y registro), `ui` (estado de espera), `skills` (`SKILL.md` y `live.md`), `docs/`. Sin dependencias nuevas.
- El panel apenas cambia de peso: un estado y una línea de texto.
