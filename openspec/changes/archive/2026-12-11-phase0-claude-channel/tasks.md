# Tasks

## 1. Esqueleto del monorepo (F0.1)

- [x] 1.1 Crear el workspace pnpm en `project/` (`pnpm-workspace.yaml`, `package.json` raíz privado, `tsconfig.base.json`) con los paquetes `packages/server` y `packages/cli`. Verificación: `pnpm install` termina sin errores.
- [x] 1.2 Configurar `tsup` y `vitest` en ambos paquetes, con versiones fijas. Verificación: `pnpm -r build` y `pnpm -r test` terminan en verde con una prueba de humo en cada paquete.
- [x] 1.3 Añadir `.pickprompt` y `dist` al `.gitignore` si no están. Verificación: `git check-ignore .pickprompt/session.json` lo confirma.

## 2. Protocolo y esquemas (D7)

- [x] 2.1 Definir con Zod el evento `prompt` (id, createdAt, prompt, element opcional), la respuesta (estado `done|error|answer`, mensaje) y los códigos de error en un módulo único del paquete `server`. Verificación: pruebas unitarias que aceptan los casos válidos y rechazan prompt vacío, estado desconocido y campos de tipo incorrecto.

## 3. Servidor local (F0.2, F0.10 servidor, F0.11)

- [x] 3.1 Implementar la cola en memoria con los estados `pending`, `delivered`, `done`, `error`, `answer` y los instantes de creación, entrega y respuesta. Verificación: pruebas unitarias de las transiciones válidas y de las inválidas.
- [x] 3.2 Implementar `POST /events` y `GET /events/{id}` con validación y token. Verificación: pruebas HTTP con 201, 400, 401 y 404 como en los escenarios de `event-server`.
- [x] 3.3 Escuchar solo en `127.0.0.1`, generar el token al arrancar y escribir y borrar `.pickprompt/session.json` (puerto por defecto 4300, configurable en `.pickprompt/config.json`). Verificación: prueba que el archivo existe mientras corre y desaparece al terminar, y que una conexión desde otra interfaz no se acepta.
- [x] 3.4 Implementar `GET /health` (`agentConnected` y pendientes) y el `timeout` de 60 s para eventos entregados sin respuesta. Verificación: prueba con reloj simulado que el evento pasa a `error` con motivo `timeout`.
- [x] 3.5 Implementar `GET /stats` con mediana y máximo de latencia de entrega, de respuesta y de ida y vuelta, y el conteo de eventos sin entregar o sin respuesta. Verificación: prueba con valores conocidos que comprueba mediana, máximo y conteos.

## 4. `pickprompt poll` (F0.4)

- [x] 4.1 Implementar el flujo SSE del servidor (`GET /agent/stream`) y la confirmación `POST /agent/ack/{id}`; el evento pasa a `delivered` solo tras la confirmación. Verificación: prueba que un evento sin confirmar sigue `pending` y se reenvía al reconectar.
- [x] 4.2 Implementar el comando `poll` que imprime una línea JSON por evento y nada más (sin latidos ni banners). Verificación: prueba que la salida de un `poll` inactivo está vacía y que cada evento produce exactamente una línea parseable.
- [x] 4.3 Reconexión con reintentos crecientes al caer el servidor. Verificación: prueba que reinicia el servidor con `poll` activo y los eventos creados tras el reinicio se reciben en orden (la cola es solo en memoria, así que no hay eventos creados durante la caída; la entrega de eventos acumulados mientras no hay `poll` ya la cubre 4.1).
- [x] 4.4 Un solo oyente: rechazo con `agent_already_listening` y `--takeover`. Verificación: pruebas de los dos escenarios de `agent-channel`, incluido el código de salida distinto de cero.

## 5. `pickprompt reply` y `serve` (F0.5)

- [x] 5.1 Implementar `POST /events/{id}/reply` y el comando `reply <id> <estado> [mensaje]` con descubrimiento desde `.pickprompt/`. Verificación: pruebas de respuesta correcta, de doble respuesta (falla sin modificar) y de servidor apagado (mensaje con cómo arrancarlo).
- [x] 5.2 Implementar los comandos `serve` y `stats` del binario `pickprompt`. Verificación: `pickprompt serve` arranca, `pickprompt stats` imprime las métricas y ambos terminan limpiamente.

## 6. Skill `/pickprompt` (F0.7)

- [x] 6.1 Escribir `project/skill/SKILL.md` con `disable-model-invocation: true`, `allowed-tools` solo para `poll` y `reply`, el arranque con `Monitor`, el re-armado y el contrato de responder siempre con `reply`. Verificación: el frontmatter es válido y la skill aparece en la lista de skills al copiarla a `.claude/skills/pickprompt/`.

## 7. Validación de riesgos R1 a R5 en sesión real (F0.11, F0.12)

- [x] 7.1 Arrancar el servidor, armar `Monitor` con `poll`, enviar 20 eventos con `curl` y responder cada uno con `reply`. Verificación: `pickprompt stats` muestra 20 enviados, 20 entregados y 20 respondidos, con las latencias registradas (R1, R3).
- [x] 7.2 Provocar la caída y el re-armado del `Monitor` (matar el proceso y re-armarlo) con eventos enviados durante el hueco. Verificación: los eventos del hueco llegan en orden y sin duplicados que cambien un resultado (R2).
- [x] 7.3 Arrancar un segundo `poll` con la escucha activa y probar `--takeover`. Verificación: el segundo recibe `agent_already_listening` y `--takeover` reemplaza al primero sin perder eventos (R4).
- [x] 7.4 Verificar durante los 20 eventos que no aparece ninguna solicitud de permiso (R5). Verificación: anotación de cero solicitudes en el registro de hallazgos.
- [x] 7.5 Redactar `docs/PHASE0-FINDINGS.md` con el veredicto (resuelto, mitigado o bloqueante) de R1 a R5, la latencia medida y la decisión de continuar o pasar al plan B. Verificación: el documento existe y cada riesgo tiene veredicto y evidencia.

## Workflow follow-up

- Ejecutar `openspec validate phase0-claude-channel` antes de archivar.
- Archivar el change y pasar al change 2 (`phase0-overlay-roundtrip`) solo si ningún riesgo de R1 a R5 resultó bloqueante.
