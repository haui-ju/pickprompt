## 1. Adaptadores

- [x] 1.1 Escribir los adaptadores de Vue, Svelte y Angular y la lectura de la marca. Verificación: pruebas unitarias de cada uno y de su precedencia.
- [x] 1.2 Comprobar en apps reales de Vue, Nuxt, Svelte, SvelteKit y Angular que el evento llega con archivo (y línea). Verificación: `element.source` del evento.

## 2. Marcado al compilar

- [x] 2.1 Escribir el plugin `pickprompt/vite` para JSX, TSX y Vue, con sus tipos. Verificación: pruebas de la transformación y de que no toca `node_modules`.
- [x] 2.2 Probarlo en apps reales de React y Vue. Verificación: el evento trae la línea exacta y el build de producción no lleva la marca.

## 3. Cierre

- [x] 3.1 Actualizar la skill, `INSTALL.md` y `docs/SOLUTIONS.md`. Verificación: nombran los frameworks y el plugin.
- [ ] 3.2 Pasar `pnpm build`, `typecheck`, `lint`, `format:check`, `pnpm test` y los e2e, y medir el panel. Verificación: sin fallos nuevos; límite confirmado.
