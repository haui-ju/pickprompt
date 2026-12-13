# Proposal

## Why

Nada comprueba hoy que la instalación esté completa ni que el script del overlay no haya llegado a un build de producción, que es la promesa central de pickprompt ("cero impacto en producción"). Y el MVP 2 termina sin una lista de aceptación ni una tanda de pruebas de navegador que cubra lo nuevo. Implementa F2.15 y F2.17 y cierra el MVP 2 (change 5).

## What Changes

- Nuevo `pickprompt check [carpeta]`: verifica la instalación (paquete, línea del overlay con su condición de desarrollo y el puerto de `config.yaml`, configuración válida y `.gitignore`) y busca el script en el build de producción. Imprime una línea por comprobación y termina con código 1 si alguna falla, para usarlo en CI.
- El build de producción se detecta por su carpeta (`.next` con `BUILD_ID`, `dist`, `build`, `out`); `--build <carpeta>` añade otras.
- Nuevo `docs/ACCEPTANCE.md` con las cinco preguntas de calidad (F2.17) y cómo se comprueba cada una.
- Pruebas de navegador del MVP 2 con Playwright: selector de tipo en los bordes, tipo añadido sin reiniciar, pregunta con opciones, posición al insertar, aviso de aprobación e historial escrito.
- Lista de validación manual con una sesión real de Claude, que reúne lo que los changes 3 y 4 dejaron pendiente.
- Cierre del MVP: criterio de salida, pesos y documentación.

Fuera de alcance: el aviso de `check` en la instalación por prompt de otros frameworks (MVP 5) y comprobar builds de Vite con rutas personalizadas.

## Capabilities

### Modified Capabilities
- `project-install`: comprobar la instalación y el build de producción.

## Impact

- `cli` (comando `check` y sus comprobaciones), `skills` (`init.md` lo menciona), `docs/` (`ACCEPTANCE.md`, `ROADMAP.md`, `SOLUTIONS.md`), `project/examples/basic` (pruebas de navegador). Sin dependencias nuevas.
- Sin cambio en el peso del cargador ni del panel.
