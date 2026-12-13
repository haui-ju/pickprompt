# Proposal

## Why

Solo hay dos modos fijos, Normal y Preguntar, con sus reglas escritas dentro de la skill: el usuario no puede cambiarlas ni crear tipos para su proyecto. Además Claude no sabe en qué página estaba el usuario. Implementa F2.22, F2.23, F2.24, F2.11 y F2.3 (MVP 2, change 1).

## What Changes

- Un `.md` por tipo en `.pickprompt/templates/`, con `name`, `icon`, `default`, `order` y, para más adelante, `model`; `common.md` vale para todos.
- `init` crea `standard.md`, `ask.md`, `insert.md` y `common.md` sin sobrescribir. Sin carpeta, se usan esas mismas reglas.
- La caja pasa al orden de la maqueta: campo arriba y abajo el elemento, el botón del tipo con su rejilla de iconos y enviar.
- Cada pedido lleva a Claude las reglas de su tipo y las comunes, además de la ruta de la página.
- La respuesta de un cambio hecho puede traer formato y archivos que se abren en el editor.
- La skill indica leer las reglas del proyecto antes de editar.
- **BREAKING** (interno): el campo `mode` del evento se sustituye por `template`.

Fuera de alcance: botones de posición al insertar y preguntas de Claude (change 2); historial (change 3); `model` se lee pero no se usa (change 4).

## Capabilities

### New Capabilities
- `templates`: tipos de pedido definidos por el proyecto.

### Modified Capabilities
- `request-mode`: elegir entre los tipos disponibles.
- `answer-view`: formato en el resultado de un cambio.

## Impact

- `common`, `server`, `cli`, `ui`, `skills`, `docs/`. Sin dependencias nuevas (`yaml` ya está).
- El panel pesa 21,5 KB gzip; subirá y se medirá. Cada pedido gasta unos cientos de tokens más.
