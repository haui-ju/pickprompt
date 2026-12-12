## 1. Servidor: conexión del navegador (F0.10, R6)

- [x] 1.1 Añadir `ws` y el módulo de origen local con `GET /handshake` (token solo para `localhost` y `127.0.0.1`, 403 en otro caso). Verificación: pruebas de origen local, origen externo y ausencia de `Origin`.
- [x] 1.2 Añadir el módulo de CORS acotado, con respuesta a `OPTIONS` y origen exacto sin comodín. Verificación: pruebas aisladas del preflight y de los encabezados devueltos.
- [x] 1.3 Dejar sin token solo `/overlay.js` y `/handshake`; el resto sigue en 401. Verificación: prueba que recorre todas las rutas.
- [x] 1.4 Implementar el WebSocket `/overlay/socket` con token en la consulta, mensaje `agent` al abrir y en cada cambio de oyente, y mensaje `reply` al responder un evento. Verificación: pruebas con un cliente `ws` de los cuatro casos (sin token, estado inicial, cambio de oyente, respuesta).
- [x] 1.5 Servir el bundle en `GET /overlay.js` con tipo JavaScript. Verificación: prueba que lo descarga sin token y comprueba que no contiene el token.

## 2. Overlay: esqueleto y conexión (F0.3, R8)

- [x] 2.1 Crear `project/packages/overlay` con Preact, Shadow DOM y build `tsup` a un solo archivo. Verificación: el build genera `overlay.js` y el overlay se monta sin modificar el DOM de la página.
- [x] 2.2 Implementar el módulo de conexión: handshake, WebSocket y reconexión con espera creciente de 0,5 s a 8 s con renegociación del token. Verificación: pruebas aisladas con reloj simulado de la secuencia de esperas y de la renegociación.
- [x] 2.3 Implementar la recuperación de eventos en vuelo tras reconectar (consulta por `GET /events/{id}`, error "servidor reiniciado" si ya no existe). Verificación: pruebas aisladas de ambos casos.

## 3. Overlay: Pick, envío y respuesta (F0.3, F0.6, F0.10)

- [x] 3.1 Implementar Pick básico con botón, selección por clic que no ejecuta la acción original y generación de etiqueta y selector. Verificación: pruebas de selección, de selector con y sin `id` y de clics normales con Pick desactivado.
- [x] 3.2 Implementar la caja de texto, el envío por `POST /events` y el rechazo del texto vacío. Verificación: pruebas del evento enviado y del envío vacío.
- [x] 3.3 Mostrar la respuesta y dibujar el recuadro verde o rojo dentro del Shadow DOM durante 3 s sin tocar el elemento. Verificación: pruebas de `done`, `answer`, `error` y expiración, y comprobación de que los atributos y estilos del elemento no cambian.
- [x] 3.4 Mostrar y retirar el aviso "sin agente conectado" según los mensajes `agent`. Verificación: pruebas de ambos cambios sin recargar.

## 4. Ejemplo y verificación en navegador (R6, R7, R8)

- [x] 4.1 Crear `project/examples/basic/` con una página de botones y su variante con CSP estricta, y un comando para servirlas. Verificación: ambas páginas cargan y se ven en el navegador.
- [x] 4.2 Escribir la prueba de Playwright del ciclo completo con oyente simulado: Pick, envío, respuesta y marca verde. Verificación: la prueba pasa y registra el tiempo desde el clic en enviar hasta ver la respuesta.
- [x] 4.3 Ejecutar la misma prueba con la página de CSP estricta (R7). Verificación: pasa, o queda anotada la directiva mínima necesaria.
- [x] 4.4 Provocar el reinicio del servidor y la caída del WebSocket con el overlay abierto (R8). Verificación: el overlay recupera la conexión y el estado del agente sin recargar, y el evento en vuelo termina en error con su motivo.
- [ ] 4.5 Probar con una sesión real de Claude que ejecute `/pickprompt`: un clic en el navegador, la respuesta de Claude y la marca visible. Verificación: ciclo completo con latencia medida desde el navegador.

## 5. Hallazgos (F0.12 parcial)

- [ ] 5.1 Añadir a `docs/PHASE0-FINDINGS.md` la sección del change 2 con veredicto y evidencia de R6, R7 y R8, la latencia desde el navegador, el tamaño del bundle y los límites aceptados. Verificación: cada riesgo tiene veredicto y evidencia.
