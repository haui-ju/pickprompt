## Why

Hoy `init` solo sabe editar el layout de Next con App Router, y la skill y los mensajes dan por hecho pnpm. En cualquier otro proyecto hay que instalar a mano.

## What Changes

- Una tabla de destinos: cada framework declara cómo reconocerlo, en qué archivo se carga el overlay, con qué condición de desarrollo y dónde deja su build. `init`, `remove` y `check` salen de esa tabla.
- Destinos: Next (App y Pages), React Router y Remix, Gatsby, Create React App, Vue CLI, webpack, Parcel, Vite (vanilla, React, Vue, Svelte, Solid, Preact, Lit), Qwik, SolidStart, SvelteKit, Astro, Nuxt, Angular, Laravel con Vite y HTML plano.
- Monorepos (Turborepo, Nx y workspaces de pnpm, npm, yarn y bun): lista las apps y prepara la elegida.
- Comando nuevo `pickprompt detect`, que usa la skill en lugar de adivinar.
- Gestor de paquetes detectado (pnpm, npm, yarn, bun) para instalar; los comandos de la skill pasan a `npx --no-install pickprompt`, iguales para todos.
- Lo que no se reconoce muestra la línea para añadirla a mano.

Features: F5.8, F5.9.

Orden: 1 de 6. No depende de otro.

Quedan fuera: el archivo y la línea del elemento en Vue, Svelte y Angular (change 2) y yarn con Plug'n'Play.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `project-install`: detección, gestores e instalación por framework.
- `install-skill`: la skill pregunta a `detect`.
- `claude-skill`: comandos que no dependen del gestor.

## Impact

- `cli/src/init/`, `cli/src/remove/`, `cli/src/check/`, comando `detect`, `server/readSession` solo si cambia el texto de ayuda, `skills/pickprompt/`, `INSTALL.md` y apps de prueba en `examples/more/frameworks/`.
- Sin cambios en el panel ni en el cargador.
- Instalar desde GitHub sigue necesitando pnpm en la máquina aunque el proyecto use otro gestor, porque el paquete se compila con pnpm al instalarse. Se resuelve al publicar (change 6).
