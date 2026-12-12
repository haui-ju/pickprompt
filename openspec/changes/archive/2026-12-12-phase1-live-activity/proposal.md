# Proposal

## Why

La actividad en vivo (F2.29) depende de hooks de Claude Code que no están comprobados en una sesión real. Se construye lo mínimo, se instala en la app de prueba y se decide con el resultado antes de diseñar el resto.

## What Changes

- Comando `pickprompt activity` que un hook de la skill ejecuta y que envía al servidor qué está haciendo Claude.
- El servidor lo reenvía al panel solo mientras hay un pedido pendiente.
- El panel muestra la actividad y los segundos transcurridos, y la respuesta completa al final; `reply --stdin` admite varias líneas.

Fuera de alcance: diseño de la maqueta, formato Markdown, plantillas, modelos y subagentes.

## Capabilities

### New Capabilities
- `live-activity`: actividad de Claude visible en el panel mientras atiende un pedido.

### Modified Capabilities

## Impact

- `project/common`, `server`, `cli`, `ui` y la skill. Sin dependencias nuevas.
