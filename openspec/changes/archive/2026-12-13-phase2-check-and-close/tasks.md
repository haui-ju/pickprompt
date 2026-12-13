# Tasks

## 1. check

- [x] 1.1 Crear `pickprompt check` con las comprobaciones de instalación (paquete, línea del overlay con condición y puerto, configuración y `.gitignore`); verificar proyecto bien instalado, sin paquete, línea sin condición y puerto distinto
- [x] 1.2 Detectar el script en un build de producción (`.next` con `BUILD_ID`, `dist`, `build`, `out` y `--build`) y terminar con código 1 si falla; verificar build limpio, build con el script, build de desarrollo, sin build y carpeta indicada

## 2. Aceptación y validación

- [x] 2.1 Crear `docs/ACCEPTANCE.md` con las cinco preguntas de calidad (F2.17) y cómo se comprueba cada una
- [x] 2.2 Escribir las pruebas de navegador del MVP 2: selector de tipo en los bordes, tipo añadido sin reiniciar, pregunta con opciones, posición al insertar, aviso de aprobación e historial escrito; verificar que pasan
- [ ] 2.3 Reunir en `docs/ACCEPTANCE.md` la lista de validación manual con una sesión real de Claude (historial, hooks de aprobación, modelo por plantilla, pregunta e inserción) y ejecutarla con el usuario

## 3. Cierre

- [x] 3.1 Mencionar `check` en `init.md` y actualizar `docs/`, criterio de salida del MVP 2 incluido; tipos, lint, formato, pruebas unitarias y de navegador, pesos y el CLI compilado
