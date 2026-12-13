# Design

## Context

Los eventos se empujan al `poll` en cuanto llegan y caducan a los 60 s de entregados. La cola vive en memoria. `recoverInflight` convierte un evento desconocido en error "Servidor reiniciado". El panel solo conoce `agentConnected`.

## Goals / Non-Goals

**Goals:** ver proposal.md. **Non-Goals:** persistir la cola en disco (llega con el historial).

## Decisions

```
pending --entrega (de uno en uno)--> delivered --reply--> done | answer | error
   |                                     |
   +--quitar--> (se borra)               +--se pierde la escucha 15 s / dejar de esperar--> interrupted
                                                                        |
                                                      reply tardío -----+--> done | answer | error
```

| Decisión | Motivo | Alternativa descartada |
| --- | --- | --- |
| El servidor retiene y entrega de uno en uno | Permite quitar de la cola y no mezcla pedidos en la sesión | Empujar todo: Claude ya los tiene y no se pueden retirar |
| `AgentService` considera presente al agente durante 15 s tras perderlo | Cubre el re-armado del `Monitor` sin avisos falsos | Sin margen: rechazaría envíos cada media hora |
| El servidor difunde la cola (`active` y `waiting`) a todas las pestañas | Cada una calcula la posición de los suyos | Preguntar por cada evento: sondeo |
| "Dejar de esperar" no detiene a Claude | No hay forma de cancelar su turno | Ocultarlo: una respuesta perdida bloquearía la cola para siempre |
| El panel marca interrumpido lo que el servidor ya no conoce | Un reinicio pierde la cola | Guardar en disco |
| Reintentar crea un evento nuevo con los datos que guarda la pestaña | El servidor puede haberlos perdido | Reabrir el anterior |

## Risks / Trade-offs

- [Claude olvida responder y la cola se detiene] → "dejar de esperar", y la respuesta tardía se sigue aceptando.
- [Dos pedidos tocan el mismo archivo tras dejar de esperar] → el panel avisa de que Claude puede seguir trabajando.
- [R5] Sin cambios en permisos.
- [El margen de 15 s no basta si Claude tarda en re-armar] → el envío se rechaza y el texto se conserva.

## Migration Plan

Reinstalar paquete y skill; `config.yaml` sin `deliverQueued` sigue siendo válido.
