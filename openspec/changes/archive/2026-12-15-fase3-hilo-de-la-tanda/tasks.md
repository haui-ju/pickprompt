# Tasks

## 1. Pieza pura

- [x] 1.1 Escribir `boundsOf` en `ui/src/lib/geometry/` (con su prueba: un elemento, varios, y que siga a los elementos al moverlos) y reexportarla desde su `index`. Verificación: la prueba nueva pasa y la prueba de arquitectura de `lib` sigue en verde.

## 2. Cuándo se abre el hilo

- [x] 2.1 Añadir `queued` a `SentRequest`, hacer que `submitQueue` lo marque y que `showReply` y `showInterrupted` abran el hilo si el pedido no es de la cola. Verificación: pruebas nuevas de la cola (la respuesta de un pick no abre la ventana y se ve la tarjeta) y de un pick normal (sigue abriendo el hilo).
- [x] 2.2 Hacer que `openInThread` abra el hilo de una tanda con el primer pick como ancla y la caja de `boundsOf`. Verificación: prueba nueva (la respuesta de una tanda abre la ventana con "Seguir preguntando", conserva las marcas numeradas y una tanda interrumpida muestra el aviso).
- [x] 2.3 Comprobar el seguimiento de una tanda. Verificación: prueba nueva (escribir en la ventana envía un pedido con `replyTo` igual al id de la tanda, sobre el primer pick, y la respuesta aparece debajo).

- [x] 2.4 Añadir a `project/skills/pickprompt/references/live.md` la línea sobre un `replyTo` desconocido. Verificación: el texto describe los dos escenarios del spec `claude-skill` y nombra la ruta real del historial.

## 3. Pruebas y documentación

- [x] 3.1 Revisar las pruebas existentes de multi-pick (`multipick.test.tsx` y los e2e de `examples/more/basic/test/mvp3.spec.ts`) y actualizar solo las que comprobaban la tarjeta de la tanda. Verificación: siguen verificando el estado por pick, el historial y la cola; pasan.
- [x] 3.2 Escribir F3.21 y reescribir la parte de F3.19 en `docs/FEATURES.md`, añadir la fila 13 de la fase 3 en `docs/ROADMAP.md` y dejar `docs/design/multipick-flow.md` con lo decidido. Verificación: F3.19 y F3.21 describen lo mismo que los requisitos del spec.
- [x] 3.3 Pasar `pnpm build`, `typecheck`, `lint`, `format:check`, `pnpm test` y los e2e de `examples/more/basic` y `examples/app` con el agente simulado arrancado en el mismo comando. Verificación: mismos números que antes más las pruebas nuevas, cargador 1946 como máximo y panel 31936 como máximo.
