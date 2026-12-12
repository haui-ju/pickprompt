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

**D2. Un comando para el hook**, que lee el JSON de la entrada estándar y nunca falla.

**D3. La actividad renueva el plazo del pedido**, para que una respuesta larga no expire a los 60 s mientras Claude sigue trabajando.

**D4. La respuesta viaja solo por `reply`.** Sin margen tras la respuesta ni texto del chat.

## Resultado de la prueba (2026-12-12, Claude Code 2.1.345 en el editor)

- Actividad: funciona.
- Texto en vivo: `MessageDisplay` entrega cada mensaje en una sola tanda al terminar (2664 letras de golpe). Se quita: no aporta, colaba charla del chat y duplicaba la respuesta.

Confirmado por el usuario en su app, en modo automático. Fuera de ese modo `reply` pide aprobación (ver la corrección de R5 en `docs/PHASE0-FINDINGS.md`).

## Risks / Trade-offs

- [El comando con `--stdin` pide permiso] → Empieza igual que el ya autorizado; se comprueba en la app de prueba.
