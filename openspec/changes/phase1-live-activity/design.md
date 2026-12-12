# Design

## Context

Prueba previa: los hooks declarados en la skill se disparan en la sesión, no dentro de subagentes. `MessageDisplay` se dispara, pero solo en una sesión interactiva puede verse si llega por tandas.

## Goals / Non-Goals

**Goals:**
- Saber si actividad y texto en vivo funcionan en el editor del usuario.

**Non-Goals:**
- Acabado visual.

## Decisions

**D1. Hooks en el frontmatter de la skill.** No se toca la configuración del usuario y solo afectan a la conversación que escucha.

**D2. Un solo comando para los dos hooks**, que lee el JSON de la entrada estándar y nunca falla.

**D3. La actividad renueva el plazo del pedido**, para que una respuesta larga no expire a los 60 s mientras Claude sigue trabajando.

## Risks / Trade-offs

- [El hook llega desordenado] → El texto lleva su índice y el panel lo ordena.
- [Se cuela otro texto del chat] → Solo se envía mientras hay un pedido pendiente.
