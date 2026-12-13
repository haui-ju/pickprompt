# Design

## Context

La skill ya declara un hook `PreToolUse` que ejecuta `pickprompt activity`; el CLI lo convierte en un texto de actividad y lo manda a `/agent/activity`, el servidor lo reenvía al panel y el historial lo guarda como paso. `logHook` anota cada hook en `hooks.log`. La plantilla ya lee `model` de su cabecera pero nadie lo usa. F2.32 dice que la detección se hace con un hook y que hay que comprobarlo.

## Goals / Non-Goals

**Goals:** ver proposal.md. **Non-Goals:** aprobar desde la página, historial de aprobaciones y modelo por pick.

## Decisions

```
Claude Code --hook PermissionRequest / Notification--> pickprompt activity --waiting--> /agent/activity --> panel "Esperando tu aprobación…"
plantilla (model) --> línea de poll --> live.md: subagente con ese modelo; la sesión responde con reply
```

| Decisión | Motivo | Alternativa descartada |
| --- | --- | --- |
| Se declaran `PermissionRequest` y `Notification` y ambos se convierten igual | F2.32 pide comprobar qué evento llega; con los dos declarados la skill funciona sea cual sea y el registro dice cuál fue | Elegir uno a ciegas |
| De `Notification` solo cuenta el tipo de permiso; el resto se ignora | Un aviso de inactividad no es una aprobación | Mostrar todos los avisos |
| El aviso reutiliza `/agent/activity` con un campo `waiting` | El camino ya existe hasta el panel y el historial | Una ruta y un mensaje nuevos |
| El estado de espera se guarda en `Live` y lo retira la siguiente actividad o la respuesta | No hay que detectar la aprobación: cualquier paso nuevo demuestra que siguió | Un hook posterior a la aprobación |
| `logHook` anota también el tipo y el mensaje de los avisos | Es la comprobación que pide F2.32, sin código extra de pruebas | Un archivo de registro aparte |
| El servidor pasa `model` en la línea de `poll`; no valida el valor | La skill lo traduce al subagente; los nombres válidos los decide Claude Code | Una lista fija de modelos que envejece |
| La delegación se ordena en `live.md` y la sesión sigue siendo quien responde | Un subagente no debe llamar a `reply`: la regla de una sola respuesta no cambia | Dejar que el subagente responda |
| Los hooks de la sesión no se declaran para el subagente | La actividad del subagente puede no llegar al panel; se comprueba en el cierre del MVP | Declararlos también en el subagente |

## Risks / Trade-offs

- [El evento de aprobación puede no dispararse desde una skill] → se declaran los dos y `hooks.log` lo muestra; si ninguno llega, F2.32 queda como limitación documentada en el cierre del MVP.
- [El subagente puede no heredar los permisos ni los hooks de la skill] → se pide aprobación como siempre y la actividad puede faltar; se prueba en el cierre.
- [Un `model` desconocido falla en el subagente] → la sesión responde `error` con el motivo.

## Migration Plan

Reinstalar paquete y skill. Las plantillas sin `model` no cambian.
