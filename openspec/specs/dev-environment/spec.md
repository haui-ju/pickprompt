# dev-environment Specification

## Purpose

Entorno de desarrollo local dentro del monorepo para iterar la interfaz y probarla con Playwright sin instalar pickprompt en otro proyecto.

## Requirements

### Requirement: Entorno de desarrollo local
`pnpm dev` en `project/` MUST levantar el servidor de pickprompt, una app Next.js con el overlay cargado solo en desarrollo y un agente simulado, y MUST recompilar el overlay al guardar. MUST usar puertos distintos de los por defecto para no chocar con otros proyectos.

#### Scenario: Levantar el entorno
- **WHEN** el desarrollador ejecuta `pnpm dev`
- **THEN** la app responde en el puerto 3100 con el overlay cargado desde el servidor del puerto 4310

#### Scenario: Pedido con agente simulado
- **WHEN** el desarrollador elige un elemento y envía un pedido
- **THEN** el agente simulado responde y el elemento queda marcado como hecho

### Requirement: Pruebas de interfaz sobre el entorno
Playwright MUST poder probar la interfaz contra la app de `examples/app`, reutilizando el entorno si ya está levantado o levantándolo si no.

#### Scenario: Prueba de recorrido
- **WHEN** se ejecuta la prueba de `examples/app`
- **THEN** elige `#save`, escribe un pedido, lo envía y ve el estado hecho
