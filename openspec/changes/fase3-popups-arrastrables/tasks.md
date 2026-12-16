## 1. Documentación de la función

- [x] 1.1 Añadir F3.22 (popups arrastrables) a `docs/FEATURES.md` y la fila 14 de la fase 3 a `docs/ROADMAP.md`. Verificación: describen lo mismo que los requisitos.

## 2. La pieza

- [x] 2.1 Escribir `useDrag` en `ui/src/lib/drag/` y exportarlo por su `index`. Verificación: pruebas de la librería (mueve, no sale de la ventana, suelta, reinicia con `resetKey`).
- [x] 2.2 Escribir `components/DraggablePopup/` y dejar `DragGrip` recibiendo `handle`. Verificación: pruebas del componente (asa arriba o en la cabecera, conserva la posición al cerrar y abrir, limita el alto) y entrada en la galería.

## 3. Quién lo usa

- [x] 3.1 Pasar `Composer`, `PickList` y `AnswerPanel` al componente. Verificación: las pruebas y e2e de arrastre que ya existen pasan sin cambiar lo que comprueban.
- [x] 3.2 Pasar `ElementCard` al componente, con el asa arriba. Verificación: pruebas nuevas de los dos escenarios de la tarjeta y revisión en el navegador en claro y oscuro.

## 4. Núcleo compartido y cierre

- [x] 4.1 Hacer que `startDrag` use el mismo núcleo y medir `overlay.js`; si pasa de 1946 bytes, dejarlo como estaba. Verificación: las pruebas de posición pasan y la barra y el botón minimizado se mueven y recuerdan su sitio.
- [x] 4.2 Actualizar `docs/DESIGN.md` (sección Componentes). Verificación: nombra `useDrag` y `DraggablePopup`.
- [ ] 4.3 Pasar `pnpm build`, `typecheck`, `lint`, `format:check`, `pnpm test` y los e2e de `examples/more/basic` y `examples/app` con el agente simulado. Verificación: sin fallos nuevos, cargador 1946 como máximo y panel 31936 como máximo.
