# Proposal

## Why

Hoy cada pick es un pedido aparte: Claude lee el contexto del proyecto una vez por cada cambio. Con varios cambios pequeños en la misma página se gastan tokens y tiempo de más, y Claude no ve el conjunto (dos cambios sobre el mismo elemento se hacen por separado). Implementa F3.1–F3.6 (MVP 3, change 1).

## What Changes

- **Borrador de picks.** Al elegir un elemento, además de enviar, el compositor permite "Añadir otro": el pick queda en un borrador con su número (marcado en la página), su texto, su tipo y, si es Insertar, su posición. Los picks del borrador se ven como fichas numeradas que se pueden abrir para editar, mover y quitar.
- **Envío único.** "Enviar" manda el pick actual y los del borrador en **un solo evento** con una lista `picks`. Con un solo pick, el evento es el de siempre.
- **Estado por pick.** Claude reporta cada pick en un bloque `picks` de la respuesta (`1 done | …`); el panel marca cada elemento con su número y su estado, y el estado general es `partial` si unos salen bien y otros fallan.
- **Historial.** Una sola entrada por envío, con cada pick numerado (elemento, instrucción y estado).
- **Claude.** `live.md` explica el evento con `picks`, que los atienda juntos (combinando los que tocan el mismo elemento) y el formato del bloque `picks`.

Fuera de alcance: adjuntos y captura (change 2), estilos computados (change 3), diálogo de historial (change 4), reorden por arrastre.

## Capabilities

### New Capabilities
- `multi-pick`: borrador de picks, envío único y estado por pick.

### Modified Capabilities
- `history`: entrada de un envío con varios picks y estado `partial`.

## Impact

- `common` (esquema del evento, `PickResult`, estado `partial`), `server` (cola, reglas por tipo, lectura del bloque `picks`, historial), `ui` (borrador, fichas, marcas numeradas), `skills` (`live.md`), `docs/`. El panel tiene poco margen de peso (23,4 de 25 KB gzip): la interfaz se escribe mínima y se mide.
