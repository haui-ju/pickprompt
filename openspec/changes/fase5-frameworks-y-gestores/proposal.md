## Why

Hoy `init` solo encuentra el layout de Next (`app/layout.tsx` o `src/app/layout.tsx`) y la skill y los mensajes dan por hecho pnpm. En otros proyectos no se puede instalar sin editar a mano.

## What Changes

- `init` detecta HTML plano, React con Vite, Next, Vue, Nuxt, Svelte, Angular y apps dentro de un monorepo, e inserta la carga solo en desarrollo. Si no reconoce el proyecto, muestra la línea y cómo añadirla.
- `init`, la skill y los mensajes usan pnpm, npm, yarn o bun según `packageManager` y el lockfile.
- `check` y `remove` funcionan en los mismos proyectos.

Features: F5.8, F5.9.

Orden: 1 de 6. No depende de otro.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `project-install`: detección de framework y de gestor de paquetes.
- `claude-skill`: comandos según el gestor.

## Impact

`cli/src/init/`, `cli/src/check/`, `skills/pickprompt/` y `examples/more/`.

## Por decidir antes de las specs

- Si Angular y Nuxt entran completos o se quedan en «mostrar la línea» en la primera versión.
- Cómo se prueba sin pnpm: hasta publicar (F5.6) no se puede instalar de verdad con los otros gestores.
