# Proposal

## Why

La fase 0 se construyó para validar el canal y no cumple las reglas de `.claude/rules/code-quality.md`. Antes de añadir las funciones de la fase 1 se ordena el código, para no construir sobre esa deuda. Ver `docs/ROADMAP.md`, "Deuda técnica conocida de la fase 0".

## What Changes

- Servidor HTTP con Hono y `@hono/node-server` en lugar de `node:http` a mano.
- Paquete compartido de protocolo: esquemas, tipos y códigos de error definidos una sola vez para servidor, CLI y overlay.
- Cada paquete expone subpaths en `exports`, sin el `index.ts` que solo re-exportaba.
- Servidor organizado en controladores y servicios.
- Carpetas por responsabilidad y un símbolo principal por archivo.
- Validación con Zod de lo que se lee de archivos y del canal; reloj y disco inyectados donde hoy se leen directamente.
- oxlint y Prettier.

El comportamiento observable no cambia: mismas rutas, códigos, mensajes y comandos. No implementa ninguna característica de `docs/FEATURES.md`.

## Capabilities

### New Capabilities

### Modified Capabilities

## Impact

- Se reorganiza `project/server`, `project/cli` y `project/ui`; nuevo `project/common`.
- Dependencias nuevas: `hono`, `@hono/node-server`, `oxlint` y `prettier`.
- El `package.json` de la raíz debe declarar las dependencias de ejecución nuevas, o la instalación desde GitHub se rompe.
