## 1. Paquete instalable desde GitHub (F0.8)

- [x] 1.1 Crear el `package.json` de la raíz con `bin`, `files`, `dependencies` y `prepare`. Verificación: instalar en una carpeta temporal desde una copia git local del repo; `pickprompt serve` arranca y `/overlay.js` responde 200.

## 2. Comando init (F0.8)

- [x] 2.1 Implementar `pickprompt init [carpeta]`: línea del overlay en `app/layout.tsx` o `src/app/layout.tsx` y `.pickprompt/` en `.gitignore`. Verificación: pruebas de carpeta indicada, primer init, init repetido, `src/app`, sin layout y sin `body`.

## 3. Skill `pickprompt` con subcomandos (F0.13)

- [x] 3.1 Mover la skill a `project/skills/pickprompt/` siguiendo skill-creator: `SKILL.md` con la tabla de subcomandos, `references/listen.md` con `pnpm exec pickprompt` y eliminar la copia `.claude/skills/pickprompt/`. Verificación: el frontmatter es válido y `allowed-tools` coincide con los comandos.
- [x] 3.2 Escribir `references/init.md`, con la detección y confirmación de la raíz. Verificación: evaluado sobre una copia limpia de una app Next, deja el paquete instalado y el layout y `.gitignore` correctos, y un argumento desconocido solo muestra la tabla; sin raíz o con varias, pregunta antes de actuar.
- [x] 3.3 Comprobar `npx skills add` sobre el repo local. Verificación: instala la skill con sus archivos de referencia en una carpeta temporal.

- [x] 3.4 Cambiar los subcomandos a tabla sin argumento, `live` y `stop`, con `references/live.md` y `stop.md`. Verificación: el servidor arrancado en segundo plano responde y deja de responder al detener la tarea; la skill se instala con sus 4 archivos.

## 4. Verificación desde GitHub

- [x] 4.1 Con el commit y push hechos por el usuario, ejecutar `npx skills add haui-ju/pickprompt --skill pickprompt -a claude-code`, `/pickprompt init`, `live` y `stop` en `temp-pruebas-pickpropmt`. Verificación: instalación completa sin pasos manuales, lista para la tarea 4.5 de `phase0-overlay-roundtrip`.
