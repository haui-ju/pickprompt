# Instalar pickprompt

Requisitos por ahora: una app Next con App Router, pnpm y Claude Code. En un monorepo, abre la sesión de Claude Code dentro de la carpeta de la app, no en la raíz del repo. El soporte para otros frameworks y gestores está planificado (F5.8 y F5.9).

## Para personas

En Claude Code, dentro de tu proyecto:

> Instala pickprompt desde github.com/haui-ju/pickprompt en este proyecto y déjalo listo.

O a mano, instalando la skill y ejecutando `/pickprompt init` en una sesión nueva:

```bash
npx skills add haui-ju/pickprompt --skill pickprompt -a claude-code
```

## Instrucciones para agentes

Si te piden instalar pickprompt en un proyecto:

1. Comprueba que es una app Next con App Router que usa pnpm, lo único soportado por ahora. Si no lo es, explica el motivo y no cambies nada.
2. Desde la raíz de la app, instala la skill: `npx -y skills add haui-ju/pickprompt --skill pickprompt -a claude-code -y`. Si los permisos de la sesión bloquean este comando, no lo intentes de otra forma: pide al usuario que lo ejecute y sigue cuando lo haya hecho.
3. Lee `.claude/skills/pickprompt/references/init.md` y sigue sus pasos. Su primer paso, preguntar y esperar el "sí" del usuario, es obligatorio aunque te haya pedido instalar. Lee el archivo: la skill recién instalada puede no estar disponible como comando hasta abrir otra sesión.
4. Si el proyecto ya tenía `pickprompt`, instálalo de nuevo igualmente: puede ser una versión antigua. Antes cierra su `pickprompt serve` si está en marcha, o se seguiría usando la versión vieja.
5. No hagas commits ni push.
