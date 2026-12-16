# Remove

Quita pickprompt del proyecto. No ejecutes comandos de git ni edites el layout a mano.

## Paso 0: dónde está la sesión

Antes de ejecutar nada, sigue [session.md](session.md).

1. Busca la raíz donde está instalado (un `package.json` con `pickprompt`).
2. Confirma con `AskUserQuestion`: `¿Quito pickprompt de este proyecto?`, con `Sí` y `No`. Sin un "sí", no cambies nada.
3. Si el servidor está en marcha, apágalo como en `stop`.
4. Ejecuta `cd <raíz> && npx --no-install pickprompt remove` y enseña sus avisos.
5. Pregunta si quitar también el paquete (con su gestor: `pnpm remove`, `npm uninstall`, `yarn remove` o `bun remove` de `pickprompt`) y las reglas de `pickprompt` en `.claude/settings.local.json`. Haz solo lo que acepte.

`.pickprompt/config.yaml` no se borra: es del usuario. Dilo al terminar.
