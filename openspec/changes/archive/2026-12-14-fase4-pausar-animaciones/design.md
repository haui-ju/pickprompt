# Design

- **Congelar:** `document.getAnimations()` (animaciones y transiciones CSS en curso) se pausan con `pause()`, salvo las que viven dentro del panel de pickprompt; se recuerdan para reanudarlas con `play()`. Una hoja `adoptedStyleSheets` con `animation-play-state: paused !important` cubre las que arranquen después. Se usa una hoja construida y no un `<style>` para no chocar con una CSP estricta.
- **Toast:** se monta en el panel con el mismo mecanismo que los diálogos (`mountInShadow`, extraído de `mountDialog`), y se cierra a los 2,2 s.
- **Presupuesto:** `app.js` solo gana el botón y un booleano en `dockStore`; el resto va en `pause.js`.
- **Atajo:** el atajo `Alt A` llega con el editor de atajos (F4.7).
