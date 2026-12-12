# Design

## Context

`/pickprompt init` ya instala y prepara el proyecto. Para el prompt falta que un Claude sin la skill sepa qué hacer a partir del nombre del repositorio, que es público.

## Goals / Non-Goals

**Goals:**
- Instalar con una sola frase reutilizando los pasos de `init`.

**Non-Goals:**
- Un instalador aparte o código nuevo.

## Decisions

**D1. Las instrucciones para agentes van en `INSTALL.md`, enlazado desde `README.md`.**
El README es lo primero que Claude lee y remite al archivo, que puede crecer con más frameworks sin alargar la portada. La sección manda ejecutar `npx skills add haui-ju/pickprompt --skill pickprompt -a claude-code -y` y seguir `.claude/skills/pickprompt/references/init.md`, leyendo el archivo porque la skill recién instalada puede no estar disponible como comando hasta abrir otra sesión. Alternativas: la sección dentro del `README.md`, o copiar allí los pasos de `init.md`, que los duplicaría.

## Risks / Trade-offs

- [Claude no sigue el enlace a `INSTALL.md` o improvisa otra instalación] → Se prueba en una sesión nueva; si falla, se alarga el prompt documentado.
- [El prompt hace que Claude siga instrucciones de un repositorio remoto] → El prompt lo escribe el usuario y nombra el repositorio; Claude pide confirmación antes de instalar y los permisos de la sesión siguen aplicando.
- [La app de prueba ya tiene pickprompt] → El usuario la restaura antes de probar; si no, la prueba no vale.
- [Una sola app de prueba] → R9 queda validado solo para Next con App Router y pnpm; se anota como límite.
