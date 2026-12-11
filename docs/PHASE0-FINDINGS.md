# Fase 0 — registro de hallazgos

Cada change de la fase 0 anota aquí lo que midió. El último (`phase0-install-and-findings`) lo consolida.

## Change 1 — `phase0-claude-channel` (2026-12-11)

### Cómo se probó

- Servidor real (`pickprompt serve`) en `project/`, puerto 4300.
- `Monitor` con `pnpm -C project exec pickprompt poll` en la sesión de Claude Code que implementó el change.
- Eventos enviados con `curl` (sin navegador). Cada evento se respondió con `pickprompt reply`.
- Pruebas automáticas: 25 en `server` y 12 en `cli` (todas en verde).

### Resultados

| Prueba | Resultado |
| --- | --- |
| 20 eventos seguidos | 20 entregados, 20 respondidos, 0 perdidos, en orden. `Monitor` los agrupó en 2 notificaciones (12 y 8) |
| Evento con `poll` caído | 3 eventos creados sin oyente quedaron `pending`, y al re-armar llegaron los 3 en orden |
| Muerte del proceso `poll` | `Monitor` lo notificó como fallo (`exit 1`), lo que permite a la skill re-armarlo |
| Segundo `poll` sin `--takeover` | Imprimió `agent_already_listening` y terminó con código 1 |
| `poll --takeover` | Recibió los eventos nuevos; el oyente anterior recibió `agent_already_listening` y terminó |
| Total tras todas las pruebas | 24 eventos, 24 respondidos, 0 pendientes, 0 con timeout |

### Latencias (servidor)

| Medida | Mediana | Máximo | Nota |
| --- | --- | --- | --- |
| Creación a entrega (`poll` imprime y confirma) | 4 ms | 16 ms en la tanda de 20; 3,3 s en los eventos creados mientras no había oyente | El máximo del segundo caso es el tiempo que el evento esperó sin oyente, no latencia del canal |
| Entrega a respuesta | ~16 s | ~25 s | Es el tiempo de turno de Claude al procesar y responder (aquí en lotes de 20 en un solo comando), no del canal |
| Ida y vuelta | ~16 s | ~25 s | Dominado por el tiempo de Claude |

Límite de la medición: el servidor mide hasta que `poll` imprime el evento. No mide cuánto tarda `Monitor` en mostrárselo a Claude; en la prueba, las notificaciones llegaron en cuanto terminó la herramienta en curso. Esa latencia (entrega a `Monitor` y vista por Claude) queda por medir en el change 2 con el ciclo real del navegador.

### Veredicto por riesgo

| # | Riesgo | Veredicto | Evidencia |
| --- | --- | --- | --- |
| R1 | Entrega por `Monitor` | Resuelto | 24 de 24 eventos entregados, en orden, sin pérdidas ni duplicados; entrega de 4 ms hasta `poll` |
| R2 | Re-armado del poll | Resuelto | Eventos acumulados sin oyente se entregan en orden al reconectar; `Monitor` avisa cuando `poll` muere |
| R3 | Fiabilidad de la respuesta | Resuelto | Sesión nueva que solo recibió el contenido de `SKILL.md` vía `/pickprompt`: armó el `Monitor` y respondió 20 de 20 eventos con `reply done`, sin instrucciones adicionales. Además, el `timeout` de 60 s convierte el silencio en `error` |
| R4 | Varias sesiones o ninguna | Resuelto | Rechazo con `agent_already_listening` y reemplazo con `--takeover`, ambos probados en vivo y en pruebas automáticas |
| R5 | Permisos sin confirmaciones | Resuelto | Con la skill activa (`allowed-tools` solo para `poll` y `reply`), 0 solicitudes de permiso en los 20 eventos, incluidos `reply` encadenados con `&&` |

### Hallazgos para tener en cuenta

- Si el proceso `poll` muere, `Monitor` lo reporta como script fallido; sin re-armado la sesión queda sorda, por eso la skill obliga a re-armarlo.
- Un oyente reemplazado con `--takeover` termina con error en vez de quedarse mudo, lo que evita sesiones zombi.
- La cola está solo en memoria: al reiniciar el servidor se pierde lo pendiente (aceptado en esta fase; a revisar con R8 en el change 2).

### Validación final con sesión nueva (2026-12-11)

- Sesión abierta en la raíz del repo, `/pickprompt` y 20 eventos con `curl` (uno cada 2 s).
- `stats`: 20 enviados, 20 entregados, 20 respondidos, 0 perdidos, 0 `timedOut`.
- Entrega servidor a `poll`: 4 ms de mediana, 15 ms máximo. Ida y vuelta: 6,6 s de mediana, 8,1 s máximo (incluye el tiempo del modelo).
- Cero solicitudes de permiso (R5).
- Hallazgo: la skill ejecutaba `pnpm exec pickprompt`, que falla desde la raíz (`ERR_PNPM_RECURSIVE_EXEC_NO_PACKAGE`) porque el paquete está en `project/`. Corregido a `pnpm -C project exec pickprompt` en la skill y en `allowed-tools`. La sesión debe abrirse en la raíz del repo.

### Decisión

R1 a R5 resueltos. El canal funciona: se continúa con el change 2 (`phase0-overlay-roundtrip`), sin plan B.
