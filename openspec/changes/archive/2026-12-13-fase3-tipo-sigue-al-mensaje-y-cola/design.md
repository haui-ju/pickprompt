# Design

- `draftStore`: se quita `typeMode`; `queued` nuevo. `setMode('single')` aplica el tipo más repetido (`mostFrequent`).
- `requestStore.sendDrafts`: con `mode: each` y `queued` llama a `submitQueue`, que envía cada pick con el camino de un pick suelto (`submitPicks([draft], …, finish = false)`) y limpia los borradores al final. Los `await` en el bucle son secuenciales a propósito: el orden de entrega es parte del comportamiento.
- Sin cambios de protocolo ni de servidor: cada pedido de la cola es un evento normal.
- `deliverQueued` (config.yaml) no interviene: es sobre entregar sin agente conectado.
