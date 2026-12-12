# Design

## Context

`server.ts` concentra rutas, SSE, CORS y ciclo de vida en unas 200 líneas. `server/src/index.ts` solo re-exporta. Los estados de respuesta y la forma de los mensajes están repetidos entre `server` y `overlay`. No hay lint ni formateador. El paquete se instala desde `main` en GitHub con dependencias declaradas en el `package.json` de la raíz.

## Goals / Non-Goals

**Goals:**
- Cumplir las reglas de código sin cambiar el comportamiento.

**Non-Goals:**
- Funciones nuevas, cambios de protocolo o de la skill.
- Cambiar el límite de 60 s, los orígenes permitidos o la cola: son de changes posteriores.

## Decisions

**D1. Primero la red de seguridad.**
Antes de mover nada se añaden pruebas de lo que hoy no está cubierto (orden entre 401 y 404, cuerpo que no es JSON, preflight, formato del flujo SSE). Las pruebas existentes solo cambian en sus imports.

**D2. Hono con `@hono/node-server`; `ws` se mantiene.**
`serve()` devuelve el servidor de Node, así que el WebSocket sigue enganchado a su evento `upgrade`. Alternativa: `@hono/node-ws`, una dependencia más sin ganancia. El flujo hacia `poll` usa el helper de SSE de Hono.

**D3. Paquete `project/common` con subpaths.**
Los esquemas Zod y los tipos van en archivos separados de las constantes que usa el overlay. El overlay importa solo tipos y constantes, para que Zod no entre en su bundle. Alternativa: que el overlay importe desde `server`, descartada porque cruza capas.

**D4. Organización.**
El servidor se divide en módulos `events/`, `agent/`, `ui/` y `status/`, con controlador (rutas) y servicio (lógica) como en NestJS pero sin decoradores ni contenedor; `http/`, `session/` y `config/` son apoyo. El CLI usa `cli/src/{client,commands,init}`. `cli/src/index.ts` se queda porque es el punto de entrada del binario.

**D5. Bordes validados e inyectados.**
`session.json`, `config.json` y los datos del SSE que lee `poll` se validan con Zod. Las utilidades reciben la ruta y el reloj como parámetros.

**D6. oxlint y Prettier.**
`typescript-eslint` no admite TypeScript 7 (comprobado: falla al arrancar). oxlint analiza TypeScript por sí mismo y trae las reglas necesarias: sin `any`, sin ternarios anidados y máximo 2 niveles. Alternativas descartadas por el usuario: ESLint con TypeScript 6 al lado, o sin lint. "Sin comentarios" se revisa a mano.

## Risks / Trade-offs

- [El cambio de servidor altera algo del canal con Claude o el navegador] → D1, pruebas de navegador locales y prueba manual al final.
- [La instalación desde GitHub se rompe] → Se prueba desde una copia git local antes de cerrar.
- [El bundle del overlay crece] → Se compara con los 8,5 KB gzip actuales.
- [`main` queda a medias para quien instala] → El usuario puede trabajar en una rama; `v0.1.0` marca la última versión probada.
