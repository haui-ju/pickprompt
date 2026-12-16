## 1. Primera tanda: tabla, detección, gestores, Next y Vite

- [x] 1.1 Escribir la tabla de destinos y la detección, con Next (App y Pages), Vite y los meta-frameworks reconocidos como «a mano» para no confundirlos con Vite. Verificación: pruebas sobre proyectos mínimos y casos de dos coincidencias.
- [x] 1.2 Detectar el gestor de paquetes y las apps de un workspace (pnpm, `workspaces`, Nx). Verificación: pruebas de los escenarios de `project-install`.
- [x] 1.3 Añadir `pickprompt detect [carpeta] --json`. Verificación: salida en un workspace y en un proyecto desconocido.
- [x] 1.4 Inserción `jsx-body` y `module`; `init`, `remove`, `check` y los avisos de `serve` usan la tabla. Verificación: `init`, `init` repetido y `remove` dejan el proyecto igual.
- [x] 1.5 Construir para producción apps reales de Next y Vite preparadas con `init`. Verificación: el build no contiene `overlay.js` y `check` pasa; en Vite, un pedido responde en la página.
- [x] 1.6 Actualizar la skill (`npx --no-install pickprompt`, gestor del proyecto), `INSTALL.md` y `docs/SOLUTIONS.md`. Verificación: no queda `pnpm exec` en la skill ni en los mensajes del CLI.

## 2. Segunda tanda: resto de destinos

- [ ] 2.1 Destinos `module`: Create React App, Vue CLI, webpack, Parcel, Gatsby, SolidStart, SvelteKit y Angular, con sus carpetas de build en `check`. Verificación: `init` y `remove` por destino.
- [ ] 2.2 Destinos `jsx-body`: React Router, Remix, Qwik y Astro. Verificación: `init` y `remove` por destino.
- [ ] 2.3 Formas `file` (Nuxt) y `html` (HTML plano). Verificación: `remove` borra solo lo que `init` creó.
- [ ] 2.4 Construir para producción apps reales de Nuxt, SvelteKit, Astro y Angular. Verificación: ningún build contiene `overlay.js`; el que no lo cumpla queda «a mano».

## 3. Cierre

- [ ] 3.1 Enviar un pedido en una app Nuxt. Verificación: la respuesta se ve en la página.
- [ ] 3.2 Actualizar `INSTALL.md`, `README.md` y `docs/SOLUTIONS.md` con todos los destinos. Verificación: coinciden con la tabla.
- [ ] 3.3 Pasar `pnpm build`, `typecheck`, `lint`, `format:check`, `pnpm test` y los e2e. Verificación: sin fallos nuevos.
