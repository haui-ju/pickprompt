# Tasks

## 1. Estándar y adaptador

- [ ] 1.1 Crear el paquete `project/locator` con sus tipos y esquemas en `common/` y añadirlo al workspace y al CLI; verificar con la instalación, la compilación y la revisión de tipos
- [ ] 1.2 Crear `reactAdapter` y `collectFrames`; verificar con elementos falsos de React 18 y 19, sin React y con datos incompletos

## 2. Traducción

- [ ] 2.1 Crear `sourceMapTranslator` con mapas por HTTP, en disco, incrustados y por secciones; verificar con mapas reales guardados
- [ ] 2.2 Crear `nextWebpackTranslator`; verificar con respuestas guardadas, incluida la falta de respuesta
- [ ] 2.3 Crear `resolveLocation`: saltar `node_modules`, ruta dentro del proyecto y precisión; verificar ambigüedad, archivo fuera del proyecto y dirección externa

## 3. Servidor y agente

- [ ] 3.1 Añadir `POST /locate` con su controlador y servicio; verificar token, entrada inválida y límites de tiempo y tamaño
- [ ] 3.2 Ampliar el evento con texto, clases y ubicación, y actualizar `skills/pickprompt/references/live.md`; verificar que `poll` los imprime

## 4. Panel

- [ ] 4.1 Localizar al elegir, mostrar archivo y línea y enviarlos; verificar que se puede enviar antes, sin respuesta y sin React
- [ ] 4.2 Actualizar `docs/SOLUTIONS.md` y `project/README.md` con la estructura y cómo añadir un adaptador; verificar que las rutas citadas existen

## 5. Comprobación con apps reales

- [ ] 5.1 Apps de prueba en `project/examples/` con Vite (React 18 y 19) y Next 16 (Turbopack y Webpack), con un botón de Radix, listas, `memo` y un monorepo; verificar en navegador que cada elemento da su archivo y línea
- [ ] 5.2 Tipos, lint, formato y todas las pruebas; `overlay.js` de 15 KB gzip como máximo, recolector de 1 KB como máximo y tiempo de localización medido
