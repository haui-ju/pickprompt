# Tasks

## 1. Contrato y servidor

- [x] 1.1 `common`: `picks` en el esquema del evento, `PickResult`, `summarizePicks`, estado `partial` y `pickResults` en `PromptEvent` y en el mensaje `reply`; verificar los límites de 2 a 12
- [x] 1.2 `server`: la cola guarda `picks`; reglas por tipo y `model` común en el flujo del agente; verificar dos tipos y modelos distintos
- [x] 1.3 `server`: `parsePickResults`, estado general calculado y `pickResults` en el mensaje; verificar todos hechos, mezcla, todos con error y sin bloque
- [x] 1.4 `server`: historial con `picks` y estado `partial`, y `entry.md` numerado; verificar una entrada de tres picks

## 2. Panel

- [x] 2.1 `draftStore` y envío único (`sendEvent` con `picks`); verificar un solo evento y un pick sin `picks`
- [x] 2.2 Compositor con "Añadir otro" y fichas numeradas (abrir, mover, quitar); marcas numeradas en la página
- [x] 2.3 Estado por pick sobre cada elemento tras la respuesta; verificar `done`, `partial` y `error`

## 3. Claude y cierre

- [x] 3.1 `live.md`: evento con `picks` y bloque `picks`; pruebas de navegador de tres picks con `partial`
- [x] 3.2 Actualizar `docs/` (ROADMAP, ACCEPTANCE); tipos, lint, formato, pruebas, pesos (panel ≤ 25 KB) y CLI compilado
