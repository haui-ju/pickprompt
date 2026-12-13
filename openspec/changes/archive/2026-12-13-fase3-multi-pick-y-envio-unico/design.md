# Design

## Evento

`newEventSchema` gana `picks` (2 a 12): cada uno con `prompt`, `template`, `position` y `element`. El `prompt` de nivel superior sigue siendo obligatorio: el panel lo arma con `summarizePicks` ("1. …\n2. …"), así el historial, la búsqueda y los consumidores que no conocen `picks` siguen funcionando. `template` del evento es el del primer pick. Un solo pick viaja como siempre, sin `picks`.

## Reglas y modelo

`rulesFor` de un envío con picks junta las reglas comunes una vez y, por cada tipo distinto, sus reglas con el encabezado "Pick N (tipo)". `model` solo se pasa si todos los tipos usados definen el mismo; si difieren, atiende la sesión (se evaluó delegar por pick y se descartó: multiplicaría los subagentes y el contexto que se quiere compartir).

## Respuesta por pick

Claude responde una sola vez con `reply`. El mensaje puede traer un bloque:

````
```picks
1 done | Cambié el texto
2 error | No encontré el elemento
```
````

`parsePickResults` (servidor) lo lee y lo quita del mensaje. El estado general se calcula: todos `done` → `done`; mezcla de `done` y `error` → `partial`; todos `error` → `error`. Sin bloque, manda el estado que mandó Claude. `partial` es un estado de respuesta nuevo; el bloque viaja como `pickResults` en el mensaje `reply` del WebSocket y en el evento.

## Panel

- `draftStore` (zustand/vanilla): lista de `Draft { id, element, target, text, template, position }`, el índice en edición y las acciones que hacen algo más que asignar (`add`, `remove`, `move`, `edit`).
- El compositor edita el pick actual; "Añadir otro" lo guarda en el borrador y vuelve a Pick. Las fichas numeradas del borrador salen en el compositor (abrir, mover antes, quitar). La página muestra un número sobre cada elemento del borrador (`Highlight` con `label`).
- Tras el envío, `SentRequest` guarda `picks` (número, elemento) y las marcas muestran el estado de cada uno cuando llega `pickResults`.
- Sin dependencias nuevas.

## Historial

`HistoryEntry` gana `picks` (número, tipo, posición, elemento, prompt y estado). La entrada sigue siendo una por envío; el estado `partial` entra en `HISTORY_STATES`. `entry.md` lista los picks numerados bajo el encabezado.
