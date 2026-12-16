## 1. Detección

- [ ] 1.1 Escribir la tabla de destinos y la detección, con su prueba sobre proyectos mínimos de cada uno y los casos de dos coincidencias. Verificación: todos los destinos de F5.8 se reconocen.
- [ ] 1.2 Detectar el gestor de paquetes y las apps de un workspace (pnpm, `workspaces`, Nx). Verificación: pruebas de los escenarios de `project-install`.
- [ ] 1.3 Añadir `pickprompt detect [carpeta] --json`. Verificación: salida en un Turborepo y en un proyecto desconocido.

## 2. Instalar, quitar y comprobar

- [ ] 2.1 Implementar las cuatro formas de inserción y hacer que `init` use la tabla. Verificación: un `init` y un `init` repetido por destino.
- [ ] 2.2 Hacer que `remove` y `check` usen la tabla, reconociendo la línea de Next actual. Verificación: `init` seguido de `remove` deja cada proyecto igual.
- [ ] 2.3 Construir para producción apps reales de Next, Vite, Nuxt, SvelteKit, Astro y Angular preparadas con `init`. Verificación: ningún build contiene `overlay.js` y `check` pasa.

## 3. Skill y documentos

- [ ] 3.1 Actualizar `init.md`, `remove.md`, `live.md` y el resto de la skill: `detect`, gestor del proyecto y `npx --no-install pickprompt`. Verificación: no queda `pnpm exec` en la skill ni en los mensajes del CLI.
- [ ] 3.2 Actualizar `INSTALL.md`, `README.md` (requisitos) y `docs/SOLUTIONS.md`. Verificación: nombran los destinos y gestores soportados.

## 4. Cierre

- [ ] 4.1 Instalar y enviar un pedido en una app Vite y en una Nuxt de `examples/more/frameworks/`. Verificación: la respuesta se ve en la página.
- [ ] 4.2 Pasar `pnpm build`, `typecheck`, `lint`, `format:check`, `pnpm test` y los e2e. Verificación: sin fallos nuevos.
