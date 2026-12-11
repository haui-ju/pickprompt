# Design

## Context

No existe código. El canal con Claude se apoya en una herramienta que ya se sabe que funciona en otro proyecto: la herramienta `Monitor` de Claude Code, que ejecuta un proceso en segundo plano y entrega a la sesión cada línea que ese proceso imprime. Lo que no se sabe es si aguanta el ciclo completo (entrega sin pérdidas, re-armado, un solo oyente, respuesta sin permisos). Ver `proposal.md` (Why) y la tabla de riesgos R1 a R5 en `docs/FEATURES.md`.

Restricciones de `openspec/config.yaml`: solo localhost, cero telemetría, sin banners, código simple y sin helpers especulativos.

## Goals / Non-Goals

**Goals:**
- Demostrar el ciclo completo evento → Claude → respuesta sin navegador, con métricas.
- Dejar la forma del protocolo (evento, respuesta, errores) estable para que el overlay del change 2 solo la consuma.
- Medir latencia y pérdidas con números, no a ojo.

**Non-Goals:**
- Persistir la cola entre reinicios del servidor (solo memoria en esta fase).
- Conexión del navegador (WebSocket, CORS, CSP): change 2.
- Instalación (`init`, `remove`, por prompt) y publicación del paquete: change 3.
- Atender los eventos con ediciones reales de código: en esta fase Claude solo responde.

## Decisions

**D1. Canal con Claude: `Monitor` sobre la salida de un proceso `poll`.**
Alternativa: servidor MCP local al que Claude se conecta. Se descarta como primera opción porque exige configurar MCP por proyecto y Claude no recibiría los eventos por iniciativa del servidor sin un bucle propio. Es el plan B si R1, R2 o R3 resultan bloqueantes.

**D2. Transporte `poll` ↔ servidor: SSE sobre HTTP.**
Alternativas: long-polling (más peticiones y latencia) y WebSocket (añade `ws` antes de necesitarlo). SSE funciona con `node:http`, tiene reconexión natural y es unidireccional, que es lo que hace falta; la confirmación de entrega va por un `POST` aparte.

**D3. Entrega al menos una vez con confirmación tras imprimir.**
El servidor envía el evento por SSE; `poll` lo imprime y confirma con `POST /agent/ack/{id}`; solo entonces pasa a `delivered`. Si `poll` cae antes de confirmar, el evento sigue `pending` y se reenvía al reconectar. Riesgo de duplicado si cae entre imprimir y confirmar: `reply` rechaza la segunda respuesta, así que el duplicado es inofensivo.

**D4. Un solo oyente: rechazar al segundo, con `--takeover` explícito.**
Alternativa: "gana el último", que silencia a la primera sesión sin avisar. Rechazar es más seguro con dos sesiones abiertas; `--takeover` cubre el caso de un oyente zombi. El servidor detecta el cierre de la conexión SSE para liberar el puesto.

**D5. Descubrimiento y seguridad: `.pickprompt/session.json`.**
Al arrancar, el servidor escribe `{ port, token, pid }` y lo borra al terminar. `poll` y `reply` lo leen desde el directorio actual. El token es aleatorio por sesión y va en un encabezado; el servidor escucha solo en `127.0.0.1`. Puerto por defecto 4300, sobreescribible en `.pickprompt/config.json`. La negociación del token para el navegador se diseña en la fase 2.

**D6. Cola en memoria con estados explícitos.**
`pending → delivered → done | error | answer`. Un evento entregado sin respuesta en 60 s pasa a `error` con motivo `timeout`. Sin persistencia: un reinicio del servidor pierde la cola, y R8 (change 2) medirá si importa.

**D7. Esquemas con Zod en un único módulo compartido.**
Evento, respuesta y errores se definen una vez y los consumen servidor, `poll` y `reply`, igual que luego el overlay.

**D8. Estructura.**
`project/packages/server` (servidor y cola) y `project/packages/cli` (binario `pickprompt` con `serve`, `poll`, `reply` y `stats`), más `project/skill/SKILL.md`. El esquema compartido vive en `server` y el `cli` lo importa. Compilación con `tsup`; pruebas con `vitest`.

**D9. Validación en sesión real.**
Los riesgos R1 a R5 se verifican en esta misma sesión de Claude Code: se arranca el servidor, se arma `Monitor` con `poll`, se envían 20 eventos con `curl` y se responde a cada uno con `reply`. El resultado se vuelca en `docs/PHASE0-FINDINGS.md` a partir de `GET /stats`.

**D10. Skill y permisos.**
`project/skill/SKILL.md` declara `allowed-tools` con solo `poll` y `reply` y `disable-model-invocation: true`. Para probar en este repo se copia a `.claude/skills/pickprompt/`; la copia automática la hace `install-skill` en el change 3.

## Risks / Trade-offs

- [`Monitor` pierde o retrasa líneas (R1)] → Medir con 20 eventos y comparar enviados, entregados y respondidos; si hay pérdida sistemática, pasar al plan B (MCP).
- [Expiración del `Monitor` deja a la sesión sorda (R2)] → La cola conserva los eventos y `poll` los entrega al reconectar; la skill obliga a re-armar. Se mide provocando la expiración o terminando el proceso.
- [Claude no cumple el contrato de responder (R3)] → El `timeout` del servidor convierte el silencio en `error` visible; se mide el porcentaje de respuestas sobre los 20 eventos.
- [Dos sesiones sobre el mismo proyecto (R4)] → Rechazo del segundo oyente con código explícito y `--takeover`.
- [Permisos que interrumpen cada evento (R5)] → `allowed-tools` mínimo; se verifica que no aparece ninguna solicitud durante los 20 eventos.
- [Cola solo en memoria] → Aceptado en fase 0; si R8 muestra que duele, se persiste en una fase posterior.
- [Las pruebas en la propia sesión de implementación pueden ser más amistosas que una sesión normal] → La skill se redacta como si fuera para una sesión nueva y se repite la demostración al cerrar el change 3 en Rupert.

## Open Questions

- Plazo de `timeout` definitivo (60 s por defecto): se ajusta con los números reales de latencia.
