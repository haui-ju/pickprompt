## Decisiones

- `requestStore.SentRequest` guarda `box` (área) y `markOf` devuelve `box ?? element`; la tarjeta usa `placeNear` sobre ese objetivo medible. Se eligió reutilizar la colocación del compositor en vez de una posición propia.
- `blockPressEvents` pasa a cubrir clic, menú contextual y eventos de hover/puntero con `stopImmediatePropagation` en captura; el `startPick` registra su hover en `window` antes que los bloqueadores para seguir funcionando.
- Al pulsar Área se bloquea al instante y se suelta cuando el bundle `selection` toma el control; si falla la descarga, se cancela el modo.
- Tooltip rico: prefiere abajo, ancho 480 px, alto 240 px, retraso de cierre de 250 ms con transición de visibilidad, para poder entrar con el ratón.
- `showToast` conserva un único aviso vigente.
- No se añaden dependencias; el panel queda dentro del presupuesto de 31 KB gzip.
