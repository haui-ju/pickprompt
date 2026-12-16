## 1. Puente

- [x] 1.1 Escribir `pickprompt bridge` con sus pruebas. Verificación: los cuatro escenarios.
- [x] 1.2 Documentar el protocolo en `docs/PROTOCOL.md`. Verificación: describe `poll`, `reply` y `bridge`.

## 2. Librería

- [x] 2.1 Exportar `pickprompt/primitives` y `pickprompt/source` con sus tipos. Verificación: se importan desde un proyecto instalado.

## 3. Cierre

- [x] 3.1 Probar de punta a punta en una app real con un agente de prueba. Verificación: la respuesta se ve en la página.
- [x] 3.2 Pasar `pnpm build`, `typecheck`, `lint`, `format:check`, `pnpm test` y los e2e. Verificación: sin fallos nuevos y límites de peso intactos.
