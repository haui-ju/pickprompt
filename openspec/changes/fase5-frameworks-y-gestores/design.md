## Context

`init`, `remove` y `check` giran en torno a `findLayout` (dos rutas de Next) y a un único patrón JSX. La skill busca apps Next por su cuenta y sus permisos y ganchos usan `pnpm exec`. `check` revisa `.next`, `dist`, `build` y `out`.

## Goals / Non-Goals

**Goals:** preparar cualquier framework conocido con un solo mecanismo, ampliable con una entrada; lo mismo para monorepos y gestores.

**Non-Goals:** resolver archivo y línea fuera de React, publicar, yarn Plug'n'Play, editar archivos de configuración de compiladores.

## Decisions

**Tabla de destinos.** Cada entrada: `id`, nombre, cómo reconocerla (dependencias y archivos), archivos candidatos, forma de inserción, condición y carpetas de build. El orden va de lo específico a lo general. Añadir un framework es añadir una entrada y su prueba; `init`, `remove`, `check` y `detect` no cambian.

**Tres formas de inserción**, compartidas por las entradas:

| Forma | Qué hace | Destinos |
| --- | --- | --- |
| `jsx-body` | Línea JSX antes de `</body>` | Next, React Router y Remix, Qwik, Astro (con `is:inline`) |
| `module` | Línea al final del archivo de entrada; si el destino declara un archivo propio y no existe, lo crea y `remove` lo borra | Vite, webpack, Parcel, CRA, Vue CLI, Angular, SolidStart, Gatsby, SvelteKit, Nuxt |
| `html` | `<script>` con guarda de `localhost` | HTML plano |

Cada inserción es una sola línea, así `remove` y `check` la reconocen. Se descarta un plugin de Vite: obliga a editar la configuración y no cubre Nuxt, SvelteKit ni lo que no es Vite.

**Condición por destino.** `import.meta.env.DEV` (Vite, Astro, SvelteKit), `import.meta.dev` (Nuxt), `process.env.NODE_ENV` (webpack), `ngDevMode` (Angular). La condición propia del usuario la sustituye.

**`detect` en el CLI.** La skill deja de tener reglas de detección en texto: lee el JSON. Una sola fuente de verdad, probada.

**Workspaces.** Las apps salen de `pnpm-workspace.yaml`, de `workspaces` en `package.json` y, en Nx, de los `project.json`. Turborepo usa los workspaces del gestor. No se leen archivos de `node_modules`.

**Un solo comando.** `npx --no-install pickprompt` encuentra el binario en `node_modules` de la app o de la raíz con cualquier gestor, y los permisos y ganchos quedan fijos. Se descarta generar la skill por gestor.

**Sin librerías nuevas.** `yaml` ya está para leer el workspace; la detección es lectura de `package.json` y comprobar archivos.

## Risks / Trade-offs

- [Que la condición no se elimine en algún build] → comprobado con builds reales de Next, Vite, Nuxt, SvelteKit, Astro, Angular, React Router, webpack y Parcel. Create React App, Vue CLI, Gatsby, Qwik y SolidStart quedan sin build real.
- [HTML plano deja la línea en el archivo publicado] → la guarda de `localhost` evita cargarla y `init` lo avisa.
- [Muchos destinos y pocas apps de prueba] → pruebas unitarias con proyectos mínimos para todos, y build real para Next, Vite, Nuxt, SvelteKit, Astro y Angular.
- [npm, yarn y bun necesitan pnpm para instalar desde GitHub] → la skill lo comprueba y lo dice; se resuelve al publicar.
- [Turborepo en modo estricto no pasa una variable propia] → solo afecta a la condición propia; el resumen lo dice.
