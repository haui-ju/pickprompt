# Stop

## Paso 0: dónde está la sesión

Comprueba que la carpeta actual tiene `.pickprompt/`. Si la tiene, sigue. Si no, búscala hacia abajo, sin entrar en `node_modules`: `find . -name .pickprompt -type d -not -path '*/node_modules/*' -maxdepth 4`. Con un resultado, di en qué carpeta está y pide al usuario que abra la sesión de Claude Code allí; no ejecutes ningún comando de pickprompt desde esta carpeta, porque pnpm no encuentra el binario fuera de la app. Con varios, lista las rutas y pide elegir. Sin ninguno, di que falta `/pickprompt init`.

1. Detén el `Monitor` de pickprompt.
2. Si el servidor lo arrancaste tú en esta sesión con `live`, detén esa tarea en segundo plano y comprueba con `pnpm exec pickprompt stats` que ya no responde.
3. Si el servidor ya estaba en marcha antes de `live`, no lo apagues: es del usuario. Dilo.
4. Confirma en una línea qué quedó apagado. `pnpm dev` no se toca.
