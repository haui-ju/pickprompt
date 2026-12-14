# Design

- **Dónde se captura:** parche de `console.*` en el cargador, porque es lo único que corre antes de que el usuario active nada. Alternativa descartada: capturar al abrir el panel (pierde lo que ocurrió antes, justo lo que suele importar).
- **Costo:** el cargador sube de 1,561 B a menos de 1,9 KB; la memoria está acotada (200 entradas de hasta 500 caracteres) y el único trabajo en reposo es un `push` por mensaje.
- **Formato:** cadenas tal cual; `Error` como su pila; el resto con `JSON.stringify` y, si falla, `String`.
- **Envío:** `filterLogs(entries, prefix)` (función pura) en el panel; el prefijo se aplica al texto del mensaje. Solo el compositor de un pick lo usa (multi-pick queda fuera).
- **Protocolo:** `logs?: { level, text }[]` en el evento nuevo y en `PromptEvent`; llega al agente con el resto del evento. Se conserva en el reintento.
