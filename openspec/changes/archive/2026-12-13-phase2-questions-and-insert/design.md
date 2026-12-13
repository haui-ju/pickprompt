# Design

## Context

`reply` acepta `done | error | answer`; el servidor convierte el Markdown en bloques (`parseAnswer`) y el panel abre la ventana solo con `answer`. Contestar a una respuesta ya existe: `followUp` envía un pedido nuevo con `replyTo`. El tipo Insertar existe desde el change 1 pero sin posición. La maqueta define los cinco botones de posición, la marca en la página y la pregunta con opciones.

## Goals / Non-Goals

**Goals:** ver proposal.md. **Non-Goals:** historial, modelo y multi-pick.

## Decisions

```
Claude --reply question--> servidor --bloque question--> ventana (opciones + campo libre)
                                                              |
              evento nuevo, replyTo = id de la pregunta  <----+
```

| Decisión | Motivo | Alternativa descartada |
| --- | --- | --- |
| `question` es una respuesta más: cierra el pedido y la cola avanza | Claude no se queda esperando y no hay estado nuevo en la cola | Mantener el pedido abierto: bloquea la cola y a la sesión |
| La contestación es un pedido nuevo con `replyTo` y el mismo tipo | Reutiliza `followUp`; Claude conserva el contexto de su conversación | Un canal de respuesta aparte |
| El bloque es un código `question` con líneas `- opción \| qué hará` | Es Markdown, así que un bloque mal escrito se ve como texto (F2.27) | JSON dentro del mensaje |
| Menos de 2 o más de 4 opciones: se ve como texto | Evita preguntas sin sentido o interminables | Recortar a 4 |
| La ventana se abre por estado (`answer` o `question`), no por tipo | Sirve para cualquier tipo, incluidos los propios | Solo en Preguntar |
| `position` es un campo opcional del evento con `top, bottom, left, right, center` | Claude lo lee sin interpretar texto | Meterlo dentro del prompt |
| Los botones de posición salen solo con la plantilla `insert` | F2.30 los liga al tipo Insertar; las propias no los piden | Un campo `positions` en la plantilla: no está en F2.22 |
| La marca se dibuja en el panel (Shadow DOM) con la geometría del elemento | No toca la app y sigue al desplazar como el resto | Pintar en el DOM de la página |
| Los textos por defecto cambian solo en el servidor | Los archivos ya creados por `init` no se sobrescriben | Reescribirlos en cada `init` |

## Risks / Trade-offs

- [Proyectos con `common.md` e `insert.md` ya creados no tienen las reglas nuevas] → se avisa en la skill que se borren para regenerarlos, o se editen a mano.
- [Una pregunta mal escrita se ve como texto] → es el comportamiento pedido; la skill da el formato exacto.
- [El panel sube de peso] → se mide al cerrar; hay 2,6 KB de margen sobre 25 KB.

## Migration Plan

Reinstalar paquete y skill. Sin cambios en datos guardados.
