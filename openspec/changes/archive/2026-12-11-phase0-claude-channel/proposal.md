# Proposal

## Why

Todo el proyecto depende de un canal fiable entre una entrada externa (luego el navegador) y una sesión de Claude Code que escuche, responda y cuyo resultado el sistema pueda recoger. Ese canal es el mayor riesgo y no se ha validado nunca; hay que probarlo primero y sin navegador, para decidir si se continúa o se cambia de canal antes de construir el overlay. Ver `docs/ROADMAP.md`, fase 0, change 1.

## What Changes

- Crear el esqueleto del monorepo pnpm en `project/` con los paquetes `server` y `cli` y la skill `/pickprompt` (F0.1).
- Servidor local con HTTP que recibe eventos simulados (por `curl`), los pone en cola con identificador y guarda sus respuestas (F0.2).
- Poll `pickprompt poll` que imprime un evento por línea en JSON para la herramienta `Monitor` de Claude, se reconecta solo y no pierde eventos (F0.4).
- Comando `pickprompt reply` con el que Claude devuelve "hecho", "error" o una respuesta de texto al servidor (F0.5).
- Skill `/pickprompt` mínima que arranca el `Monitor` y fija el contrato de responder siempre con `reply` (F0.7).
- Detección en el servidor de si hay una sesión de Claude escuchando (F0.10, parte del servidor).
- Medición de latencia de ida y vuelta y de eventos perdidos (F0.11).
- Primera entrada en `docs/PHASE0-FINDINGS.md` con el veredicto de R1 a R5.

Fuera de alcance: overlay, loader, Pick, WebSocket hacia el navegador, `init` y `remove`, instalación por prompt, resolver de fuente y cualquier edición real de código (changes 2 y 3 de la fase 0 y fases posteriores).

## Capabilities

### New Capabilities
- `event-server`: servidor local que recibe eventos, los encola con identificador, guarda respuestas, protege el acceso con token y expone si hay agente escuchando y métricas del ciclo.
- `agent-channel`: entrega de eventos a Claude mediante `pickprompt poll` (una línea JSON por evento, reconexión sin pérdidas, un solo oyente) y devolución de resultados mediante `pickprompt reply`.
- `claude-skill`: contrato de la skill `/pickprompt` que arranca la escucha con `Monitor` y obliga a Claude a responder con `reply` a cada evento.

### Modified Capabilities

## Impact

- Código nuevo en `project/` (paquetes `server` y `cli`, `skill/`); no toca ningún proyecto externo.
- Escribe `.pickprompt/` (configuración y sesión local) en el proyecto donde se ejecuta; está en `.gitignore`.
- Dependencias nuevas: `zod`, `cac`, `tsup`, `vitest` y `typescript`. `ws` entra en el change 2, cuando el navegador se conecta.
- Riesgos que despeja: R1, R2, R3, R4 y R5 de `docs/FEATURES.md`.
