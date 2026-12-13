# Design

## Context

Los eventos viven en `EventQueue`, en memoria, con prompt, plantilla, página, elemento, estado, mensaje y bloques. Las respuestas ya se convierten en bloques (`parseAnswer`), los archivos cambiados salen de la lista bajo `## Archivos` (`parseFiles`) y la actividad de Claude llega al servidor por `/agent/activity`. `init` ya ignora `.pickprompt/history/` en git. La skill tiene `init`, `live`, `stop` y `remove`; falta `history`.

## Goals / Non-Goals

**Goals:** ver proposal.md. **Non-Goals:** ventana del historial en la página, reejecutar pedidos, tokens, `model` y hooks.

## Decisions

```
EventsService --crear / actividad / responder / interrumpir--> HistoryService --> history/<AAAAMMDD>-<HHMM>-<id>/{entry.json, entry.md}
                                                                      ^
pickprompt history [--status --text --since --limit] / clear ---------+  (lee y borra archivos, sin servidor)
```

| Decisión | Motivo | Alternativa descartada |
| --- | --- | --- |
| Un módulo `server/src/history` con servicio y escritor, y `EventsService` lo avisa de cada cambio | La cola sigue sin saber de disco | Escribir desde `EventQueue` |
| `entry.json` es la única fuente y `entry.md` se genera de él en cada escritura | Nunca se desincronizan | Guardar los dos a mano |
| Una entrada por conversación: las repreguntas y contestaciones (`replyTo`) se añaden a la entrada raíz, que da el nombre de la carpeta | F2.18 las quiere en la misma entrada | Una carpeta por evento |
| Si el `replyTo` apunta a un pedido que el servidor no recuerda, se abre entrada nueva | Tras reiniciar la memoria está vacía | Buscar en disco por id |
| El resumen y todos los archivos cambiados se sacan del mensaje de `reply` que ya existe, sin el recorte de 4 del panel | F2.19 pide no gastar tokens: la skill ya manda ese formato | Opciones nuevas en `reply` |
| Los pasos son los textos de `/agent/activity` del pedido en curso, con su hora | Ya llegan al servidor | Un hook nuevo |
| `retryOf` es un campo opcional del evento; el reintento de la interfaz lo envía | F2.18 guarda el original sin inventar un canal | Deducirlo por el texto |
| `pickprompt history` y `history clear` leen y borran archivos sin servidor y validan `entry.json` con Zod | Funcionan con el servidor apagado y el dato está en el borde | Rutas HTTP |
| Una línea JSON por entrada, con la ruta de `entry.md` | Claude filtra sin leer todo y abre solo lo que hace falta | Imprimir las entradas completas |
| La lógica de búsqueda y borrado es una función pura con la carpeta y la fecha como parámetros | Caja negra y probable aislada | Leer `cwd` y el reloj dentro |
| La retención corre al arrancar y con un temporizador diario que no retiene el proceso | Sin trabajo en reposo: un disparo al día | Sondeo |
| La skill autoriza `history*` y la confirmación del borrado está en sus instrucciones | Es el patrón que ya usan `reply` y `stats` | Autorizar solo la lectura y pedir permiso para borrar: dos preguntas por lo mismo |

## Risks / Trade-offs

- [Un borrado sin confirmar si Claude se salta las instrucciones] → el borrado exige `--older-than` o `--all` explícitos, y `--dry-run` cuenta antes.
- [Varias escrituras de la misma entrada seguidas] → se escribe completa y de forma síncrona en cada cambio; son archivos pequeños.
- [El historial crece] → `retentionDays` y `history clear`; la carpeta está ignorada en git.
- [Datos sensibles en el texto del elemento] → el texto visible ya se recorta a 200 caracteres y no se guarda HTML ni valores de formularios.

## Migration Plan

Reinstalar paquete y skill; `init` de actualización añade el permiso. Sin datos que migrar.
