# Proposal

## Why

A veces el contexto del pick hace falta fuera de Claude Code (un ticket, otra herramienta). Implementa F4.6.

## What Changes

- Botón «Copiar como markdown» en el compositor: copia al portapapeles el pedido con su elemento, selector, selección, mensaje y logs adjuntos.
- Un toast «Copiado como markdown» muestra una vista previa y se cierra solo; si el navegador no permite copiar, el toast lo dice.
- Construcción del markdown, portapapeles y toast viven en el bundle `markdown` (bajo demanda). El toast se comparte con el de pausa (`showToast`).

## Capabilities

### New Capabilities
- `markdown-copy`

## Impact

- `ui` (bundle `markdown`, compositor, `showToast`), `server` (ruta del bundle), pruebas, `docs/`.
