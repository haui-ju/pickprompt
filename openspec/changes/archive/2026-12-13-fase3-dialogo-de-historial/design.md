# Design

## Servidor

- `GET /history?types=a,b&failed=1&q=texto&offset=0&limit=20` → `{ entries, total }`. Cada resumen lleva `id, createdAt, template, templates, state, prompt, page, tag, picks`. `types` filtra por el tipo de la entrada o de cualquiera de sus picks; `failed` deja `error`, `partial` e `interrupted`; `q` busca en el mismo texto que `pickprompt history`. Orden: más reciente primero. Se lee de disco en cada consulta (solo cuando se abre el diálogo).
- `GET /history/:id` → la entrada completa (`entry.json`).
- `POST /history/:id/rerun` → crea un evento con el prompt, tipo, posición, página, elemento, picks y adjuntos (las rutas ya guardadas) de la entrada, y `rerunOf: id`. Solo si la entrada falló (`409 not_rerunnable`); sin agente, `409 agent_absent` como cualquier pedido. El evento nuevo abre su propia entrada.
- `GET /history.js` sirve el bundle, igual que `/capture.js`.

## Panel

- El botón de la barra (`openHistory`) carga el bundle con el cargador de scripts que ya usa la captura, ahora genérico (`loadBundle(bridge, 'capture' | 'history')`), y llama a `bridge.history(connection)`. `Connection.authorized` pasa a público para que el bundle haga sus propias peticiones con el token, sin añadir métodos al panel.
- El bundle monta su propio shadow root con `STYLES`, y una copia de Preact (solo se paga al abrir el diálogo). Usa `Modal`, `MultiSelect`, `TextInput`, `ListItem`, `Badge` y `AnswerBlocks`, ya existentes.
- **Reabrir una entrada** se muestra dentro del diálogo con `AnswerBlocks`, no en el panel de respuestas de la página: ese panel se ancla a un elemento vivo y cuesta bytes que el panel no tiene. Es la misma vista de bloques.
- **Reejecutar** muestra un aviso en el diálogo ("Enviado a Claude: el resultado queda en el historial"). No se sigue en vivo: el diálogo no recibe el canal de eventos.
- La búsqueda espera 250 ms tras escribir antes de consultar (un temporizador cancelable, sin sondeo).

## Claude

`live.md`: con `rerunOf`, el pedido es una reejecución; localiza el elemento por `source`, `selector`, `text` y `classes` en el código actual; si no existe o hay varios candidatos, responde `error` con el motivo y no cambia nada.
