# Tasks

## 1. Preferencias

- [ ] 1.1 Actualizar `docs/FEATURES.md` (F1.15 ignora también `hooks.log`) y `docs/ROADMAP.md`; verificar que coinciden con el proposal
- [ ] 1.2 Crear `readConfig` con `config.yaml`, valores por defecto y respaldo de `config.json`; verificar archivo ausente, inválido y antiguo

## 2. Orígenes

- [ ] 2.1 Aplicar `origins` a CORS y `/handshake`, con aviso al arrancar para `*`; verificar origen local, añadido, rechazado y `*`
- [ ] 2.2 Mostrar en el panel el origen rechazado; verificar en navegador

## 3. Instalación

- [ ] 3.1 Ampliar `pickprompt init` con `--port`, `--origin` y `--env`, `config.yaml` y `.gitignore`; verificar primer init, repetido, condición propia y proyecto no compatible
- [ ] 3.2 Añadir `pickprompt remove`; verificar que deja los archivos como antes y que no toca una línea cambiada a mano
- [ ] 3.3 Reescribir `references/init.md`, añadir `references/remove.md` y el subcomando; verificar en la app de pruebas el formulario, los permisos y la desinstalación

## 4. Tema

- [ ] 4.1 Añadir `PUT /theme` y el tema en `/handshake`; verificar que guarda sin perder comentarios
- [ ] 4.2 Añadir el botón de tema al panel; verificar en navegador los tres valores y que persiste al recargar

## 5. Comprobación

- [ ] 5.1 Tipos, lint, formato, pruebas unitarias y de navegador, `overlay.js` de 20 KB gzip como máximo y el CLI compilado
